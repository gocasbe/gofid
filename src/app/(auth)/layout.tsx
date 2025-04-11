//import ClientFooter from "@/components/ClientFooter";
import { Toaster } from "sonner";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
      <Toaster position="bottom-right" />
        {children}
      </main>
      {/* <ClientFooter /> */}
    </div>
  );
}



