import { Router, Response } from "express";
import { prisma } from "../lib/db";
import { requireAuth } from "../middleware/auth";
import { AuthRequest } from "../lib/types";

const router = Router();

// GET /api/statements — list all statements for logged in user
router.get("/", requireAuth, async (req: AuthRequest, res: Response) => {

  console.log('THIS IS RUNNING')
  const statements = await prisma.statement.findMany({
    where: { userId: req.user!.id },
    orderBy: { uploadedAt: "desc" },
    include: {
      _count: { select: { transaction: true } },
      summary: {
        select: {
          totalIncome: true,
          totalExpense: true,
          netFlow: true,
        },
      },
    },
  });

  return res.json({ data: statements });
});

// GET /api/statements/:id — single statement with transactions
router.get("/:id", requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const statement = await prisma.statement.findFirst({
    where: {
      id,
      userId: req.user!.id,
    },
    include: {
      transaction: {
        orderBy: { date: "desc" },
      },
      summary: true,
    },
  });

  if (!statement) {
    return res.status(404).json({ error: "Statement not found" });
  }

  return res.json({ data: statement });
});

// DELETE /api/statements/:id
router.delete("/:id", requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const statement = await prisma.statement.findFirst({
    where: { id, userId: req.user!.id },
  });

  if (!statement) {
    return res.status(404).json({ error: "Statement not found" });
  }

  await prisma.statement.delete({ where: { id } });

  return res.status(204).send();
});

export default router