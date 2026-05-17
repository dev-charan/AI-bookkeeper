import { Layout } from "../components/Layout";
import { PageHeader } from "../components/PageHeader";

export function Dashboard() {
  return (
    <Layout>
      <PageHeader title="Dashboard" subtitle="Overview of your finances" />
      <p className="text-gray-500 text-sm">Coming soon...</p>
    </Layout>
  );
}
