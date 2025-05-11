import { Toaster } from "sonner";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Assurez-vous que Toaster est bien placé pour afficher les notifications */}
        <Toaster position="bottom-right" duration={5000} />
        {children}
      </main>
    </div>
  );
}
