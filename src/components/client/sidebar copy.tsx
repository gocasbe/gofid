"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Scan,
  Gift,
  History,
  User,
  Bell,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GofidLogoLongDark } from "@/components/Gofid-logo";

const navItems = [
  { name: "Tableau de bord", href: "/dashboard", icon: Home },
  { name: "Scanner", href: "/scan", icon: Scan },
  { name: "Récompenses", href: "/rewards", icon: Gift },
  { name: "Transactions", href: "/transactions", icon: History },
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Profil", href: "/profile", icon: User },
  { name: "Paramètres", href: "/parametres", icon: Settings },
  { name: "Déconnexion", href: "/logout", icon: X },
  // Ajoutez d'autres éléments de navigation ici
  // { name: "Aide", href: "/help", icon: HelpCircle },
  // { name: "Contact", href: "/contact", icon: Phone },
  // { name: "À propos", href: "/about", icon: Info },
  // { name: "Politique de confidentialité", href: "/privacy", icon: Lock },
  // { name: "Conditions d'utilisation", href: "/terms", icon: FileText },
  // { name: "Blog", href: "/blog", icon: BookOpen },
  // { name: "Forum", href: "/forum", icon: MessageCircle },
  // { name: "Support", href: "/support", icon: HelpCircle },
  // { name: "FAQ", href: "/faq", icon: HelpCircle },
  // { name: "Forum", href: "/forum", icon: MessageCircle },
];

export function ClientSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [shouldRender, setShouldRender] = useState(true);
  const isDashboard = pathname === "/" || pathname === "/login" || pathname === "/register";

  useEffect(() => {
    if (isDashboard) {
      setShouldRender(false);
    } else {
      setShouldRender(true);
    }
    if (["/", "/login", "/register"].includes(pathname)) {
      setShouldRender(false);
    } else {
      setShouldRender(true);
    }

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [pathname]);

  if (!shouldRender) return null;

  return (
    <div >
      {isMobile && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4  md:hidden bg-primary text-white p-2 rounded-full shadow-lg"
        >
          <Menu className="h-6 w-6" />
        </Button>
      )}

      <AnimatePresence>
        {(isOpen || !isMobile) && (
          <motion.div
            initial={{ x: isMobile ? "-100%" : 0 }}
            animate={{ x: 0 }}
            exit={{ x: isMobile ? "-100%" : 0 }}
            transition={{ duration: 0.3 }}
            className="w-64 fixed top-0 left-0 h-full bg-gray-900 text-white backdrop-blur-md border-r border-gray-800 shadow-lg flex flex-col  "
          >
            <div className="p-6 border-b border-gray-800 flex items-center justify-between">
              <Link href="/" className="flex items-center space-x-2">
                <GofidLogoLongDark width={150} height={50} />
              </Link>
              {isMobile && (
                <Button
                  onClick={() => setIsOpen(false)}
                  className="md:hidden"
                  title="Fermer la sidebar"
                >   
                  <X className="h-6 w-6 text-gray-500" />
                </Button>
              )}
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={pathname === item.href ? "secondary" : "ghost"}
                    className={`w-full justify-start px-4 py-3 rounded-lg text-sm font-medium flex items-center ${
                      pathname === item.href
                        ? "bg-gray-800 text-blue-400"
                        : "hover:bg-gray-800 hover:text-blue-400"
                    }`}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Button>
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t border-gray-800">
              <Link href="/parametres">
                <Button
                  variant="ghost"
                  className="w-full justify-start px-4 py-3 hover:bg-gray-800 hover:text-blue-400"
                >
                  <Settings className="mr-3 h-5 w-5" />
                  Paramètres
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
