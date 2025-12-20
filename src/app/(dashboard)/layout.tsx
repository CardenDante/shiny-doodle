import { Sidebar } from "@/components/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 sm:p-6 lg:p-8 mt-14 lg:mt-0">
          {children}
        </main>
        <footer className="sticky bottom-0 flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 border-t border-blue-200 bg-white shadow-lg">
          <p className="text-xs sm:text-sm text-gray-600">
            Powered by <span className="font-semibold text-blue-600">Chacha Technologies</span>
          </p>
        </footer>
      </div>
    </div>
  );
}
