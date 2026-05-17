import { useState } from "react";
import { formatDate } from "../lib/format";

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: string;
  category: string;
  confidence: number;
  flagged: boolean;
}

interface TransactionTableProps {
  transactions: Transaction[];
}

const CATEGORY_COLORS: Record<string, string> = {
  Salaries: "bg-purple-50 text-purple-700",
  "Client Payment": "bg-green-50  text-green-700",
  "Vendor Payment": "bg-blue-50   text-blue-700",
  "Raw Materials": "bg-orange-50 text-orange-700",
  Utilities: "bg-gray-50   text-gray-600",
  Rent: "bg-pink-50   text-pink-700",
  Logistics: "bg-cyan-50   text-cyan-700",
  Marketing: "bg-indigo-50 text-indigo-700",
  Tax: "bg-red-50    text-red-700",
  "Loan Repayment": "bg-rose-50   text-rose-700",
  "Bank Charges": "bg-slate-50  text-slate-600",
  Miscellaneous: "bg-gray-50   text-gray-500",
  "Processing...": "bg-gray-50   text-gray-400",
};

export function TransactionTable({ transactions }: TransactionTableProps) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const categories = [
    "all",
    ...Array.from(new Set(transactions.map((t) => t.category))),
  ];

  const filtered = transactions.filter((t) => {
    const matchesFilter = filter === "all" || t.category === filter;
    const matchesSearch = t.description
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="bg-white border border-gray-200 rounded-xl">
      {/* Table header */}
      <div className="p-4 border-b border-gray-100 flex items-center gap-3 flex-wrap">
        <h3 className="text-sm font-medium text-gray-700 mr-auto">
          Transactions
          <span className="ml-2 text-xs text-gray-400 font-normal">
            {filtered.length} of {transactions.length}
          </span>
        </h3>

        {/* Search */}
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-40"
        />

        {/* Category filter */}
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "All categories" : c}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400">
                Date
              </th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400">
                Description
              </th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400">
                Category
              </th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                {/* Date */}
                <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                  {formatDate(t.date)}
                </td>

                {/* Description + flagged */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700">
                      {t.description}
                    </span>
                    {t.flagged && (
                      <span className="text-xs px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded font-medium">
                        Review
                      </span>
                    )}
                    {t.confidence < 0.6 && t.confidence > 0 && (
                      <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-400 rounded">
                        Low confidence
                      </span>
                    )}
                  </div>
                </td>

                {/* Category badge */}
                <td className="px-4 py-3">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      CATEGORY_COLORS[t.category] || "bg-gray-50 text-gray-500"
                    }`}
                  >
                    {t.category}
                  </span>
                </td>

                {/* Amount */}
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <span
                    className={`text-sm font-medium ${
                      t.type === "credit" ? "text-green-600" : "text-gray-700"
                    }`}
                  >
                    {t.type === "credit" ? "+" : "-"}
                    {new Intl.NumberFormat("en-IN", {
                      style: "currency",
                      currency: "INR",
                      maximumFractionDigits: 0,
                    }).format(t.amount)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-10 text-sm text-gray-400">
            No transactions match your filter
          </div>
        )}
      </div>
    </div>
  );
}
