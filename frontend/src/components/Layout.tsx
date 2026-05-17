import { Sidebar } from "./Sidebar";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      {/* ml-56 offsets the fixed sidebar width */}
      <main className="ml-56 flex-1 p-8">{children}</main>
    </div>
  );
}
