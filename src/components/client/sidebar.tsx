"use client";

import {
  Home,
  Scan,
  // Gift,
  History,
  User,
  // Bell,
  Settings,
  X,
  Menu,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {  GofidLogoLongLigth, GofidLogoShortLigth } from "../Gofid-logo";
const navItems = [
  { name: "Tableau de bord", href: "/dashboard", icon: Home },
  { name: "Scanner", href: "/scan", icon: Scan },
  // { name: "Récompenses", href: "/rewards", icon: Gift },
  { name: "Transactions", href: "/transactions", icon: History },
 // { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Profil", href: "/profile", icon: User },
];
const navItemsMobile = [
  { name: "Tableau de bord", href: "/dashboard", icon: Home },
  { name: "Scanner", href: "/scan", icon: Scan },
  // { name: "Récompenses", href: "/rewards", icon: Gift },
  { name: "Transactions", href: "/transactions", icon: History },
 // { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Profil", href: "/profile", icon: User },
  { name: "Paramètres", href: "/parametres", icon: Settings },
];

export function ClientSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Sidebar Trigger */}
      <Button
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40"
        size="icon"
        variant="outline"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 z-30 w-64 border-r bg-white flex-col">
        <div className="p-4 border-b h-20">
          <Link href="/" className="flex items-center space-x-2">
            <GofidLogoLongLigth width={150} height={50} />
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto p-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 my-0.5 text-sm font-medium transition-colors",
                pathname === item.href
                  ? "bg-[#1E93D1] text-white font-bold"
                  : "hover:bg-[#1e92d169]"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t">
          <Link
            href="/parametres"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100"
          >
            <Settings className="h-5 w-5" />
            Paramètres
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50">
          <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
            <div className="flex items-center justify-between p-4 border-b">
              <Link href="/" className="flex items-center space-x-1">
                <GofidLogoShortLigth width={100} height={50} />
                <h2 className="font-bold text-2xl">GoFid</h2>
              </Link>
              <Button
                onClick={() => setIsOpen(false)}
                size="icon"
                variant="ghost"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <nav className="p-2">
              {navItemsMobile.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                    pathname === item.href
                      ? "bg-[#1E93D1] text-primary"
                      : "hover:bg-[#1E93D1]"
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              ))}
            </nav>
            {/* <div className="h-full justify-center items-center flex">
            <div className="p-0 border-t h-auto ">
              <Link
                href="/settings"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100"
              >
                <Settings className="h-5 w-5" />
                Paramètres
              </Link>
              </div>
            </div> */}
          </div>
        </div>
      )}
    </>
  );
}

// 'use client';

// import {
//   Home,
//   Scan,
//   Gift,
//   History,
//   User,
//   Bell,
//   Settings,
//   X,
//   Menu,
// } from "lucide-react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { useState } from "react";
// import { Button } from "@/components/ui/button";
// import { cn } from "@/lib/utils";
// import { GofidLogoLongDark } from "../Gofid-logo";

// const navItems = [
//   { name: "Tableau de bord", href: "/dashboard", icon: Home },
//   { name: "Scanner", href: "/scan", icon: Scan },
//   { name: "Récompenses", href: "/rewards", icon: Gift },
//   { name: "Transactions", href: "/transactions", icon: History },
//   { name: "Notifications", href: "/notifications", icon: Bell },
//   { name: "Profil", href: "/profile", icon: User },
// ];

// export function ClientSidebar() {
//   const pathname = usePathname();
//   const [isOpen, setIsOpen] = useState(false);

//   return (
//     <>
//       {/* Mobile Sidebar Trigger */}
//       <Button
//         onClick={() => setIsOpen(true)}
//         className="md:hidden fixed top-4 left-4 z-40"
//         size="icon"
//         variant="outline"
//       >
//         <Menu className="h-5 w-5 text-[#101828]" />
//       </Button>

//       {/* Sidebar Desktop */}
//       <aside className="hidden md:flex fixed inset-y-0 left-0 z-30 w-64 border-r border-gray-700 bg-[#101828] flex-col h-screen ">
//         <div className="p-4 border-b border-gray-700">
//           <Link href="/" className="flex items-center space-x-2">
//             <GofidLogoLongDark width={150} height={50} />
//           </Link>
//         </div>
//         <nav className="flex-1 overflow-y-auto p-2">
//           {navItems.map((item) => (
//             <Link
//               key={item.name}
//               href={item.href}
//               className={cn(
//                 "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
//                 pathname === item.href
//                   ? "bg-primary/10 text-white"
//                   : "text-gray-400 hover:bg-gray-800 hover:text-white"
//               )}
//             >
//               <item.icon className="h-5 w-5" />
//               {item.name}
//             </Link>
//           ))}
//         </nav>
//         <div className="p-4 border-t border-gray-700">
//           <Link
//             href="/settings"
//             className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white"
//           >
//             <Settings className="h-5 w-5" />
//             Paramètres
//           </Link>
//         </div>
//       </aside>

//       {/* Mobile Sidebar */}
//       {isOpen && (
//         <div className="md:hidden fixed inset-0 z-50 bg-black/50">
//           <div className="fixed inset-y-0 left-0 z-50 w-64 bg-[#101828] shadow-lg">
//             <div className="flex items-center justify-between p-4 border-b border-gray-700">
//               <h1 className="text-xl font-bold text-white">GoFid</h1>
//               <Button
//                 onClick={() => setIsOpen(false)}
//                 size="icon"
//                 variant="ghost"
//               >
//                 <X className="h-5 w-5 text-white" />
//               </Button>
//             </div>
//             <nav className="p-2">
//               {navItems.map((item) => (
//                 <Link
//                   key={item.name}
//                   href={item.href}
//                   className={cn(
//                     "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
//                     pathname === item.href
//                       ? "bg-primary/10 text-white"
//                       : "text-gray-400 hover:bg-gray-800 hover:text-white"
//                   )}
//                   onClick={() => setIsOpen(false)}
//                 >
//                   <item.icon className="h-5 w-5" />
//                   {item.name}
//                 </Link>
//               ))}
//             </nav>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }
