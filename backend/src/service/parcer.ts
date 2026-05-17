// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PDFParse } = require("pdf-parse");
import Papa from "papaparse";

export interface RawTransaction {
  date: string;
  description: string;
  amount: number;
  type: "debit" | "credit";
}

export async function parseStatement(
  buffer: Buffer,
  mimetype: string,
): Promise<RawTransaction[]> {
  if (mimetype === "text/csv" || mimetype === "application/vnd.ms-excel") {
    return parseCSV(buffer.toString());
  }

  if (mimetype === "application/pdf") {
    return parsePDF(buffer);
  }

  throw new Error("Unsupported file type");
}

// CSV parsing
function parseCSV(content: string): RawTransaction[] {
  const { data } = Papa.parse(content, {
    header: true,
    skipEmptyLines: true,
  });

  return (data as any[])
    .map((row) => {
      // Handle different column name formats from different banks
      const date = row["Date"] || row["date"] || row["VALUE DATE"];
      const description =
        row["Description"] ||
        row["Narration"] ||
        row["PARTICULARS"] ||
        row["details"];
      const rawAmount = row["Amount"] || row["Debit"] || row["AMOUNT"];
      const typeHint = row["Type"] || row["Dr/Cr"] || "";

      if (!date || !description || !rawAmount) return null;

      const amount = Math.abs(parseFloat(String(rawAmount).replace(/,/g, "")));
      const type = deriveType(
        typeHint,
        parseFloat(String(rawAmount).replace(/,/g, "")),
      );

      return { date, description: description.trim(), amount, type };
    })
    .filter(Boolean) as RawTransaction[];
}

// PDF parsing
async function parsePDF(buffer: Buffer): Promise<RawTransaction[]> {
  const parser = new PDFParse({ data: buffer });
  const { text } = await parser.getText();
  const lines = text
    .split("\n")
    .map((l: string) => l.trim())
    .filter(Boolean);
  const transactions: RawTransaction[] = [];

  // Pattern covers most Indian bank statement formats
  // e.g: "01/03/2024  NEFT - Reliance vendor  45,000.00  Dr"
  const pattern =
    /(\d{2}[\/\-]\d{2}[\/\-]\d{4})\s+(.+?)\s+([\d,]+\.\d{2})\s+(Dr|Cr)/i;

  for (const line of lines) {
    const match = line.match(pattern);
    if (match) {
      transactions.push({
        date: match[1],
        description: match[2].trim(),
        amount: parseFloat(match[3].replace(/,/g, "")),
        type: match[4].toLowerCase() === "dr" ? "debit" : "credit",
      });
    }
  }

  return transactions;
}

// Derive debit/credit from type hint or amount sign
function deriveType(hint: string, amount: number): "debit" | "credit" {
  if (hint) {
    const h = hint.toLowerCase();
    if (h.includes("dr") || h.includes("debit")) return "debit";
    if (h.includes("cr") || h.includes("credit")) return "credit";
  }
  return amount < 0 ? "debit" : "credit";
}

// Get "2024-03" from parsed transactions
export function deriveMonth(transactions: RawTransaction[]): string {
  if (!transactions.length) return new Date().toISOString().slice(0, 7);

  const first = new Date(transactions[0].date);
  const month = String(first.getMonth() + 1).padStart(2, "0");
  return `${first.getFullYear()}-${month}`;
}
