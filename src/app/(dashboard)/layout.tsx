import { Sidebar } from "@/components/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden w-full max-w-full">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-gray-50 p-4 sm:p-6 lg:p-8 mt-14 lg:mt-0 w-full max-w-full">
          <div className="w-full max-w-full">
            {children}
          </div>
        </main>
        <footer className="flex-shrink-0 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-3 bg-white border-t border-gray-200">
          <a
            href="https://https://chach-a.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs sm:text-sm text-gray-600 hover:text-blue-600 transition-colors font-mono tracking-wide"
          >
            Powered by <span className="font-semibold text-blue-600">Chacha Technologies</span>
          </a>
        </footer>
      </div>
    </div>
  );
}
