import { Response, Router } from "express";
import { requireAuth } from "../middleware/auth";
import { AuthRequest } from "../lib/types";
import { upload } from "../lib/multer";
import { prisma } from "../lib/db";
import { parseStatement, deriveMonth, RawTransaction } from "../service/parcer";
import { categorizeTransactions } from "../service/categorizer";

const router = Router();

router.post(
  "/",
  requireAuth,
  upload.single("statement"),
  async (req: AuthRequest, res: Response) => {
    // 1. Validate file exists
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { buffer, mimetype, originalname } = req.file;
    const userId = req.user!.id;

    try {
      // 2. Parse file into raw transactions
      const rawTransactions = await parseStatement(buffer, mimetype);

      if (!rawTransactions.length) {
        return res.status(400).json({
          error: "No transactions found in file. Check the format.",
        });
      }

      // 3. Create statement record
      const statement = await prisma.statement.create({
        data: {
          userId,
          fileName: originalname,
          month: deriveMonth(rawTransactions),
        },
      });

      // 4. Save raw transactions immediately (unategorized)
      await prisma.transaction.createMany({
        data: rawTransactions.map((t) => ({
          statementId: statement.id,
          date: new Date(t.date),
          description: t.description,
          amount: t.amount,
          type: t.type,
          category: "Processing...",
          confidence: 0,
        })),
      });

      // 5. Return immediately — don't make user wait for AI
      res.status(202).json({
        data: {
          statementId: statement.id,
          totalTransactions: rawTransactions.length,
          message: "File uploaded. AI categorization in progress.",
        },
      });

      // 6. Run AI categorization in background (after response sent)
      runCategorization(statement.id, rawTransactions).catch(console.error);
    } catch (err: any) {
      console.error("Upload error:", err);
      return res.status(500).json({ error: err.message || "Upload failed" });
    }
  },
);

// Runs after response is already sent
async function runCategorization(
  statementId: string,
  rawTransactions: RawTransaction[],
) {
  try {
    console.log(`Starting AI categorization for statement ${statementId}`);

    const categories = await categorizeTransactions(rawTransactions);

    // Update each transaction with its AI category
    await Promise.all(
      categories.map((cat, i) =>
        prisma.transaction.updateMany({
          where: {
            statementId,
            description: rawTransactions[i].description,
          },
          data: {
            category: cat.category,
            confidence: cat.confidence,
            flagged: cat.confidence < 0.6, // flag low confidence
          },
        }),
      ),
    );

    console.log(`Categorization complete for statement ${statementId}`);
  } catch (err) {
    console.error(`Categorization failed for ${statementId}:`, err);
  }
}

export default router;
