import "dotenv/config";
import { prisma } from "./db";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding...");

  // 1. Create user
  const hashedPassword = await bcrypt.hash("password123", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@business.com" },
    update: {},
    create: {
      email: "demo@business.com",
      password: hashedPassword,
      businessName: "Charan Enterprises",
    },
  });

  console.log("Created user:", user.email);

  // 2. Create a statement
  const statement = await prisma.statement.create({
    data: {
      userId: user.id,
      fileName: "march_2024_statement.csv",
      month: "2024-03",
    },
  });

  console.log("Created statement:", statement.id);

  // 3. Create transactions
  const transactions = [
    {
      description: "NEFT - Reliance Industries vendor payment",
      amount: 45000,
      type: "debit",
      category: "Vendor Payment",
      confidence: 0.95,
    },
    {
      description: "SALARY CREDIT - Staff March 2024",
      amount: 120000,
      type: "debit",
      category: "Salaries",
      confidence: 0.98,
    },
    {
      description: "CLIENT PAYMENT - Tata Projects Ltd",
      amount: 250000,
      type: "credit",
      category: "Client Payment",
      confidence: 0.97,
    },
    {
      description: "ELECTRICITY BILL BESCOM",
      amount: 8500,
      type: "debit",
      category: "Utilities",
      confidence: 0.93,
    },
    {
      description: "GOOGLE ADS PAYMENT",
      amount: 15000,
      type: "debit",
      category: "Marketing",
      confidence: 0.91,
    },
    {
      description: "OFFICE RENT - March",
      amount: 35000,
      type: "debit",
      category: "Rent",
      confidence: 0.99,
    },
    {
      description: "RAW MATERIAL PURCHASE - Steel suppliers",
      amount: 67000,
      type: "debit",
      category: "Raw Materials",
      confidence: 0.94,
    },
    {
      description: "CLIENT PAYMENT - Infosys BPO",
      amount: 180000,
      type: "credit",
      category: "Client Payment",
      confidence: 0.96,
    },
    {
      description: "GST PAYMENT - March quarter",
      amount: 22000,
      type: "debit",
      category: "Tax",
      confidence: 0.97,
    },
    {
      description: "LOGISTICS - Delhivery courier charges",
      amount: 12000,
      type: "debit",
      category: "Logistics",
      confidence: 0.92,
    },
    {
      description: "BANK CHARGES - HDFC processing fee",
      amount: 500,
      type: "debit",
      category: "Bank Charges",
      confidence: 0.99,
    },
    {
      description: "NEFT - Unknown vendor XYZ123",
      amount: 89000,
      type: "debit",
      category: "Miscellaneous",
      confidence: 0.45,
      flagged: true,
    },
    {
      description: "CLIENT PAYMENT - Wipro Technologies",
      amount: 320000,
      type: "credit",
      category: "Client Payment",
      confidence: 0.97,
    },
    {
      description: "LOAN REPAYMENT - HDFC Bank EMI",
      amount: 28000,
      type: "debit",
      category: "Loan Repayment",
      confidence: 0.98,
    },
    {
      description: "LOGISTICS - Blue Dart urgent shipment",
      amount: 45000,
      type: "debit",
      category: "Logistics",
      confidence: 0.89,
      flagged: true,
    },
  ];

  await prisma.transaction.createMany({
    data: transactions.map((t, i) => ({
      statementId: statement.id,
      date: new Date(2024, 2, i + 1), // March 1–15
      description: t.description,
      amount: t.amount,
      type: t.type,
      category: t.category,
      confidence: t.confidence,
      flagged: t.flagged ?? false,
    })),
  });

  console.log(`Created ${transactions.length} transactions`);

  // 4. Create summary
  const totalIncome = transactions
    .filter((t) => t.type === "credit")
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === "debit")
    .reduce((s, t) => s + t.amount, 0);

  await prisma.summary.create({
    data: {
      statementId: statement.id,
      totalIncome,
      totalExpense,
      netFlow: totalIncome - totalExpense,
      topCategories: [
        { category: "Salaries", amount: 120000, pct: 29 },
        { category: "Raw Materials", amount: 67000, pct: 16 },
        { category: "Vendor Payment", amount: 45000, pct: 11 },
        { category: "Logistics", amount: 57000, pct: 14 },
        { category: "Rent", amount: 35000, pct: 8 },
      ],
      anomalies: [
        {
          description:
            "Unusually large miscellaneous payment of ₹89,000 to unknown vendor XYZ123",
          reason:
            "Low confidence categorization and no matching vendor in previous transactions",
        },
        {
          description: "Logistics spend doubled compared to typical months",
          reason: "₹57,000 total on logistics — 2.3x higher than average",
        },
      ],
      aiNarrative:
        "March 2024 was a strong revenue month with ₹7.5L in client payments from Tata, Infosys, and Wipro. " +
        "However expenses were high at ₹4.1L, primarily driven by salaries and an unusual ₹89K payment to an unrecognized vendor. " +
        "Net cash flow is positive at ₹3.4L but the flagged transactions warrant immediate review.",
    },
  });

  console.log("Created summary");
  console.log("Seed complete.");
  console.log("Login with → email: demo@business.com  password: password123");
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
