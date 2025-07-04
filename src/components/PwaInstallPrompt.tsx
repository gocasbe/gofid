// // components/PwaInstallPrompt.tsx
// "use client";
// import { useEffect, useState } from "react";
// import { toast } from "sonner";

// export default function PwaInstallPrompt() {
//   const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);

//   useEffect(() => {
//     const handler = (e: Event) => {
//       e.preventDefault();
//       setDeferredPrompt(e);

//       toast.custom((t) => (
//         <div className="p-4 bg-white dark:bg-zinc-900 rounded-lg shadow-lg flex flex-col gap-2 w-[300px]">
//           <div className="font-semibold text-lg">Installer l'application</div>
//           <div className="text-sm text-zinc-600 dark:text-zinc-300">
//             Voulez-vous ajouter cette application à votre écran d'accueil ?
//           </div>
//           <div className="flex justify-end gap-2 mt-2">
//             <button
//               onClick={() => {
//                 toast.dismiss(t);
//               }}
//               className="px-3 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300 dark:bg-zinc-700 dark:hover:bg-zinc-600"
//             >
//               Plus tard
//             </button>
//             <button
//               onClick={() => {
//                 if ((e as any).prompt) {
//                   (e as any).prompt();
//                 }
//                 toast.dismiss(t);
//               }}
//               className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700"
//             >
//               Installer
//             </button>
//           </div>
//         </div>
//       ));
//     };

//     window.addEventListener("beforeinstallprompt", handler as EventListener);

//     return () => {
//       window.removeEventListener("beforeinstallprompt", handler as EventListener);
//     };
//   }, []);

//   return null;
// }



// components/PwaInstallPrompt.tsx
"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { colors } from "@/utils/colors";

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);

      toast.custom((t) => (
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-lg shadow-lg flex flex-col gap-2 w-[300px]">
          <div className="font-semibold text-lg">Installer l'application</div>
          <div className="text-sm text-zinc-600 dark:text-zinc-300">
            Voulez-vous ajouter cette application à votre écran d'accueil ?
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={() => {
                toast.dismiss(t);
              }}
              className="px-3 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300 dark:bg-zinc-700 dark:hover:bg-zinc-600"
            >
              Plus tard
            </button>
            <button
              onClick={() => {
                if ((e as any).prompt) {
                  (e as any).prompt();
                }
                toast.dismiss(t);
              }}
              className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              Installer
            </button>
          </div>
        </div>
      ));
    };

    window.addEventListener("beforeinstallprompt", handler as EventListener);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler as EventListener);
    };
  }, []);

  return null;
}
