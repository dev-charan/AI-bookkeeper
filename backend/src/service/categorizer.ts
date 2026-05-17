import { openai } from "../lib/openai";
import { RawTransaction } from "./parcer";

export const CATEGORIES = [
  "Rent",
  "Salaries",
  "Raw Materials",
  "Utilities",
  "Logistics",
  "Marketing",
  "Tax",
  "Loan Repayment",
  "Client Payment",
  "Vendor Payment",
  "Bank Charges",
  "Miscellaneous",
];

interface CategoryResult {
  category: string;
  confidence: number;
}

export async function categorizeTransactions(
  transactions: RawTransaction[],
): Promise<CategoryResult[]> {
  const BATCH_SIZE = 50;
  const results: CategoryResult[] = [];

  // Process in batches of 50 — one API call per batch
  for (let i = 0; i < transactions.length; i += BATCH_SIZE) {
    const batch = transactions.slice(i, i + BATCH_SIZE);
    console.log(`Categorizing batch ${Math.floor(i / BATCH_SIZE) + 1}...`);

    const batchResults = await categorizeBatch(batch);
    results.push(...batchResults);
  }

  return results;
}

async function categorizeBatch(
  batch: RawTransaction[],
): Promise<CategoryResult[]> {
  const input = batch
    .map((t, idx) => `${idx + 1}. "${t.description}" — ₹${t.amount} ${t.type}`)
    .join("\n");

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini", // cheap + fast for categorization
    temperature: 0.1, // low = more consistent output
    messages: [
      {
        role: "system",
        content: `You are a bookkeeping assistant for Indian small businesses.
Categorize each transaction into exactly one category from this list:
${CATEGORIES.join(", ")}

Rules:
- Use "Client Payment" for incoming payments from clients
- Use "Vendor Payment" for outgoing payments to suppliers
- Use "Miscellaneous" only when nothing else fits
- Confidence 0.9+ means very sure, below 0.6 means uncertain

Respond ONLY with a valid JSON array, one object per transaction, in the same order:
[{ "category": "...", "confidence": 0.0 }]

No explanation. No markdown. Just the JSON array.`,
      },
      {
        role: "user",
        content: input,
      },
    ],
  });

  try {
    const text = response.choices[0].message.content ?? "[]";
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    // If AI returns malformed JSON — fallback to Miscellaneous
    return batch.map(() => ({ category: "Miscellaneous", confidence: 0.0 }));
  }
}
