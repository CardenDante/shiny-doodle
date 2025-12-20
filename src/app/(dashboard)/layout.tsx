import { Sidebar } from "@/components/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-gray-50 p-6 lg:p-8 mt-16 lg:mt-0">
        {children}
        <footer className="mt-12 py-6 border-t border-blue-200">
          <p className="text-center text-sm text-gray-600">
            Powered and Maintained by <span className="font-semibold text-blue-600">Chacha Technologies</span>
          </p>
        </footer>
      </main>
    </div>
  );
}
