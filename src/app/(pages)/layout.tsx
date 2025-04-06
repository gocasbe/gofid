import { ClientSidebar } from "@/components/client/sidebar";
import { Navbar } from "@/components/client/navbar";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <ClientSidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6 md:ml-64 mt-16 ">
          {children}
        </main>
      </div>
    </div>
  );
}