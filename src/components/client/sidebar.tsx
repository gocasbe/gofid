"use client";

import {
  Home,
  Scan,
  History,
  User,
  Settings,
  X,
  Menu,
  Search,
  Bell,
  Badge,
  UserCog,
  Store
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GofidLogoLongLigth, GofidLogoShortLigth } from "../Gofid-logo";
import { useAuth, useLogout } from "@/services/auth.apis";
import { toast } from "sonner";
import  Loader  from "@/components/loader/loader";

// definition des éléments de navigation ==========================================
const navItems = [
  { name: "Tableau de bord", href: "/dashboard", icon: Home },
  { name: "scanner votre facture", href: "/scan", icon: Scan },
  { name: "Transactions", href: "/transactions", icon: History },
  { name: "Profil", href: "/profile", icon: User },
];

const navItemsMobile = [
  { name: "Tableau de bord", href: "/dashboard", icon: Home },
  { name: "scanner votre facture", href: "/scan", icon: Scan },
  { name: "Transactions", href: "/transactions", icon: History },
  { name: "Profil", href: "/profile", icon: User },
  { name: "Paramètres", href: "/parametres", icon: Settings },
];
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const adminItems = [
  { name: "Tableau de bord", href: "/dashboard", icon: Home },
  { name: "Transactions", href: "/transactions", icon: History },
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "scanner votre facture", href: "/scan", icon: Scan },
  // { name: "Paramètres", href: "/parametres", icon: Settings },

  { name: "Programmes de fidélité", href: "/admin/fidelite", icon: Badge },
  { name: "Gestion des utilisateurs", href: "/admin/users", icon: UserCog },
  { name: "Gestion des magasins", href: "/admin/store", icon: Store },
  { name: "Profil", href: "/profile", icon: User },
  // { name: "Déconnexion", href: "/logout", icon: X },
]
// 
export function ClientSidebar() {
  const router = useRouter();
  // Utiliser le hook useAuth pour récupérer les informations de l'utilisateur
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { mutate, data, isPending, isError } = useAuth();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    mutate(); // déclenche la requête quand le composant est monté
  }, []);
  
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isMobile, setIsMobile] = useState(false);

  // Détecter la taille de l'écran
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    // Vérifier immédiatement
    checkScreenSize();

    // Ajouter un listener pour les changements de taille
    window.addEventListener('resize', checkScreenSize);

    // Nettoyer le listener
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const handleNavigation = async (href: string) => {
    setIsLoading(true);
    setIsOpen(false);
    try {
      await router.push(href);
    } finally {
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
        <div className="text-center">
          <Loader className="w-10 h-10 mb-4" />
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header principal mobile avec recherche et notifications */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-30 px-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button
            onClick={() => setIsOpen(true)}
            className="h-10 w-10 p-0 flex items-center justify-center"
            size="icon"
            variant="outline"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div onClick={() => handleNavigation("/")} className="flex items-center cursor-pointer">
            <GofidLogoShortLigth width={30} height={30} />
            <span className="font-bold text-lg ml-1">GoFid</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative flex items-center bg-gray-100 rounded-full h-10 w-10">
            <Button onClick={() => { setIsOpen(true) }} variant="ghost" size="icon" className="h-10 w-10 rounded-full p-0">
              <Search className="h-5 w-5 text-gray-500" />
            </Button>
          </div>
          <Button onClick={() => handleNavigation("/notifications")} variant="ghost" size="icon" className="h-10 w-10 rounded-full p-0">
            <Bell className="h-5 w-5" />
          </Button>

          <Button onClick={() => handleNavigation("/profile")} variant="ghost" size="icon" className="h-10 w-10 rounded-full p-0">
            <User className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 z-30 w-16 lg:w-64 border-r bg-white flex-col transition-all duration-300 ease-in-out">
        <div className="p-4 border-b h-20 flex items-center justify-center lg:justify-start">
          <div onClick={() => handleNavigation("/")} className="flex items-center space-x-2 cursor-pointer">
            <span className="lg:hidden">
              <GofidLogoShortLigth width={40} height={40} />
            </span>
            <span className="hidden lg:block">
              <GofidLogoLongLigth width={150} height={50} />
            </span>
          </div>
        </div>
        {/* ============================Navigation items POUR LE CLIENT============================ */}
        {data?.data?.user?.type_utilisateur === "CLIENT" && (<nav className="flex-1 overflow-y-auto p-2">
          {navItems.map((item) => (
            <div
              key={item.name}
              onClick={() => handleNavigation(item.href)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 my-0.5 text-sm font-medium transition-colors cursor-pointer",
                pathname === item.href
                  ? "bg-[#1E93D1] text-white font-bold"
                  : "hover:bg-[#1e92d169]",
                "lg:justify-start justify-center"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="hidden lg:block">{item.name}</span>
            </div>
          ))}
        </nav>)}

        {/* ====================== NAVIGATION ITEMS POUR L'ADMIN===================== */}
        {data?.data?.user?.type_utilisateur === "ADMIN" && (<nav className="flex-1 overflow-y-auto p-2">
          {adminItems.map((item) => (
            <div
              key={item.name}
              onClick={() => handleNavigation(item.href)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 my-0.5 text-sm font-medium transition-colors cursor-pointer",
                pathname === item.href
                  ? "bg-[#1E93D1] text-white font-bold"
                  : "hover:bg-[#1e92d169]",
                "lg:justify-start justify-center"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="hidden lg:block">{item.name}</span>
            </div>
          ))}
        </nav>)}

        {/* ============================Navigation items POUR LE CLIENT============================ */}
        <div className="p-4 border-t">
          <Button
            onClick={() => {
              setIsLoading(true);
              logout();
              setTimeout(() => setIsLoading(false), 500);
            }}
            variant="secondary"
            className="w-5/6 mb-3 hover:bg-red-400 flex items-center"
            disabled={isLoggingOut}
          >
            <X className="h-5 w-5 mr-2" />
            {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
          </Button>
          <div className="p-1 border-t">  </div>
          <div
            onClick={() => handleNavigation("/parametres")}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 cursor-pointer",
              "lg:justify-start justify-center"
            )}
          >
            <Settings className="h-5 w-5" />
            <span className="hidden lg:block">Paramètres</span>
          </div>
        </div>
      </aside>
      {/* 
      /* Mobile Sidebar */ }
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50">
          <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
            <div className="flex items-center justify-between p-4 border-b">
              <div onClick={() => handleNavigation("/")} className="flex items-center space-x-1 cursor-pointer">
                <GofidLogoShortLigth width={35} height={35} />
                <h2 className="font-bold text-xl">GoFid</h2>
              </div>
              <Button
                onClick={() => setIsOpen(false)}
                size="icon"
                variant="ghost"
                className="h-10 w-10 p-0"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="p-4 border-b">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search className="h-4 w-4 text-gray-500" />
                </div>
                <input
                  type="search"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Rechercher..."
                />
              </div>
            </div>

            <nav className="p-2 overflow-y-auto max-h-[calc(100vh-180px)]">
              {data?.data?.user?.type_utilisateur === "CLIENT" && (
                <nav className="mt-4">
                  {navItemsMobile.map((item) => (
                    <div
                      key={item.name}
                      onClick={() => handleNavigation(item.href)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer",
                        pathname === item.href
                          ? "bg-[#1E93D1] text-white"
                          : "hover:bg-[#1e92d169]"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.name}
                    </div>
                  ))}
                </nav>
              )}
              {/* Admin Items */}
              {data?.data?.user?.type_utilisateur === "ADMIN" && (
                <nav className="mt-4">
                  {adminItems.map((item) => (
                    <div
                      key={item.name}
                      onClick={() => handleNavigation(item.href)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer",
                        pathname === item.href
                          ? "bg-[#1E93D1] text-white"
                          : "hover:bg-[#1e92d169]"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.name}
                    </div>
                  ))}
                </nav>
              )}
            </nav>

            <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-white">
              {/* / bouton de deconnexion */}
              <Button
                onClick={() => {
                  setIsLoading(true);
                  logout();
                  toast.success("Déconnexion réussie!", {
                    description: "Vous avez été déconnecté.",
                    className: "bg-green-500 text-white",
                  });
                  setTimeout(() => setIsLoading(false), 500);
                }}
                variant="secondary"
                className="w-full mb-3 hover:bg-red-400 flex items-center justify-center"
                disabled={isLoggingOut}
              >
                {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
              </Button>

              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                  <User className="h-5 w-5 text-gray-700" />
                </div>
                <div>
                  <p className="font-medium text-sm">Utilisateur</p>
                  {isPending && <p className="text-xs text-gray-500">Chargement...</p>}
                  {isError && <p className="text-xs text-red-500">Erreur de chargement</p>}
                  {!isPending && !isError && (
                    <p className="text-xs text-gray-500">
                      {data?.data?.user?.email || "Email non disponible"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation pour mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-30 h-16">
        <div className="grid grid-cols-4 h-full">
          {navItems.map((item) => (
            <div
              key={item.name}
              onClick={() => handleNavigation(item.href)}
              className={cn(
                "flex flex-col items-center justify-center text-xs text-center px-1 cursor-pointer",
                pathname === item.href
                  ? "text-[#1E93D1] font-medium"
                  : "text-gray-500"
              )}
            >
              <item.icon className="h-5 w-5 mb-1" />
              <span className="text-center w-full">{item.name}</span>
            </div>
          ))}
        </div>
      </nav>

      {/* Espace pour compenser la hauteur du header mobile et de la navigation du bas */}
      <div className="md:hidden h-16"></div>
      <div className="md:hidden h-16 pb-16"></div>
    </>
  );
}