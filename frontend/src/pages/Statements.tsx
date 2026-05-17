import { useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { PageHeader } from "../components/PageHeader";
import { KPICard } from "../components/KPICard";
import { CategoryChart } from "../components/CategoryChart";
import { AnomalyCard } from "../components/AnomalyCard";
import { TransactionTable } from "../components/TransactionTable";
import { useStatements, useStatement, useUpload } from "../hooks/useStatements";
import { formatMonth } from "../lib/format";

export function Statements() {
  const { data: statements = [], isLoading } = useStatements();
  const { mutate: upload, isPending } = useUpload();
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) upload(file);
    e.target.value = "";
  }

  return (
    <Layout>
      <PageHeader
        title="Statements"
        subtitle="Your uploaded bank statements"
        action={
          <>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.csv"
              className="hidden"
              onChange={handleFile}
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={isPending}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {isPending ? "Uploading…" : "Upload Statement"}
            </button>
          </>
        }
      />

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && statements.length === 0 && (
        <p className="text-gray-500 text-sm">
          No statements yet. Upload one to get started.
        </p>
      )}

      {!isLoading && statements.length > 0 && (
        <div className="space-y-3">
          {statements.map((s: any) => (
            <Link
              key={s._id}
              to={`/statements/${s._id}`}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-5 py-4 hover:border-blue-300 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-gray-800">
                  {formatMonth(s.month)}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{s.fileName}</p>
              </div>
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}

export function StatementDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: statement, isLoading } = useStatement(id!);

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-4">
          <div className="h-8 w-48 bg-gray-100 rounded-lg animate-pulse" />
          <div className="h-28 bg-gray-100 rounded-xl animate-pulse" />
          <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </Layout>
    );
  }

  if (!statement) {
    return (
      <Layout>
        <p className="text-gray-500 text-sm">Statement not found.</p>
      </Layout>
    );
  }

  const { summary, transactions } = statement;

  return (
    <Layout>
      <PageHeader
        title={formatMonth(statement.month)}
        subtitle={`${statement.fileName} · ${transactions.length} transactions`}
        action={
          <button
            onClick={() => navigate("/statements")}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back
          </button>
        }
      />

      {!summary && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3">
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin shrink-0" />
          <p className="text-sm text-blue-700">
            AI is categorizing your transactions. Refresh in a few seconds.
          </p>
        </div>
      )}

      {summary && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <KPICard label="Total Income" value={summary.totalIncome} color="green" />
            <KPICard label="Total Expenses" value={summary.totalExpense} color="red" />
            <KPICard label="Net Cash Flow" value={summary.netFlow} color="blue" />
          </div>

          <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                AI Summary
              </span>
            </div>
            <p className="text-sm text-blue-900 leading-relaxed">
              {summary.aiNarrative}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <CategoryChart data={summary.topCategories as any} />

            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-sm font-medium text-gray-700 mb-4">
                Flagged for review
                <span className="ml-2 text-xs text-gray-400 font-normal">
                  {(summary.anomalies as any[]).length} items
                </span>
              </h3>

              {(summary.anomalies as any[]).length === 0 ? (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  No anomalies detected
                </div>
              ) : (
                <div className="space-y-3">
                  {(summary.anomalies as any[]).map((a, i) => (
                    <AnomalyCard key={i} description={a.description} reason={a.reason} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <TransactionTable transactions={transactions} />
    </Layout>
  );
}

export default StatementDetail;
