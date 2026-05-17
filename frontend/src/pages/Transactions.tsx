import { Layout } from "../components/Layout";
import { PageHeader } from "../components/PageHeader";

export function Transactions() {
  return (
    <Layout>
      <PageHeader
        title="Transactions"
        subtitle="All transactions across statements"
      />
      <p className="text-gray-500 text-sm">Coming soon...</p>
    </Layout>
  );
}
