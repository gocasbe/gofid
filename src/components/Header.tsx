"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import { GofidLogoLongDark } from "./Gofid-logo";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Menu, X } from "lucide-react";
import clsx from "clsx";

const navigationItems = [
  {
    title: "Fonctionnalités",
    href: "#features",
    subItems: [
      {
        title: "Programme de fidélité",
        href: "#features#loyalty",
        description: "Système de points innovant pour vos clients"
      },
      {
        title: "Analytiques",
        href: "#features#analytics",
        description: "Tableaux de bord complets en temps réel"
      },
      {
        title: "Gestion des magasins",
        href: "#features#stores",
        description: "Multi-boutiques avec administration dédiée"
      }
    ]
  },
  {
    title: "Solutions",
    href: "#solutions",
    subItems: [
      {
        title: "Pour les commerçants",
        href: "#solutions#merchants",
        description: "Boostez votre fidélisation client"
      },
      {
        title: "Pour les entreprises",
        href: "#solutions#business",
        description: "Programmes fidélité corporate"
      }
    ]
  },
  {
    title: "Tarifs",
    href: "#pricing"
  }
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const navigateToLogin = () => router.push("/login");
  const navigateToDemo = () => router.push("/demo");

  // Détecter le scroll pour changer l'apparence de la navbar
  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 20;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [scrolled]);

  // Gérer la fermeture du menu mobile après clic sur un lien
  const handleMobileNavigation = (href: string) => {
    router.push(href);
    setIsSheetOpen(false);
  };

  return (
    <header className={clsx(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
      scrolled ? "bg-gray-900/90 backdrop-blur-md shadow-lg" : "bg-gray-900/70 backdrop-blur-sm"
    )}>
      <nav className="container mx-auto px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center">
        {/* Logo et navigation principale */}
        <div className="flex items-center space-x-4 sm:space-x-10">
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="hidden xs:block">
              <GofidLogoLongDark width={120} height={40} className="w-auto h-6 sm:h-8 md:h-10" />
            </div>
            <div className="xs:hidden">
              <div className="w-8 h-8 bg-blue-500 rounded-full group-hover:bg-blue-400 transition-all duration-300 flex items-center justify-center">
                <span className="text-white font-bold text-sm">GF</span>
              </div>
            </div>
          </Link>

          {/* Navigation desktop */}
          <NavigationMenu className="hidden md:block">
            <NavigationMenuList className="space-x-1">
              {navigationItems.map((item) => (
                item.subItems ? (
                  <NavigationMenuItem key={item.title}>
                    <NavigationMenuTrigger className="bg-transparent text-white hover:text-blue-400 hover:bg-gray-800/60">
                      {item.title}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="bg-gray-800 border border-gray-700 rounded-lg shadow-xl">
                      <ul className="grid gap-1 p-4 w-[300px] md:w-[350px]">
                        {item.subItems.map((subItem) => (
                          <li key={subItem.title}>
                            <Link href={subItem.href} legacyBehavior passHref>
                              <NavigationMenuLink className="hover:bg-gray-700 rounded-md p-3 block transition-all duration-200">
                                <div className="text-white font-medium">{subItem.title}</div>
                                <div className="text-gray-400 text-sm mt-1">{subItem.description}</div>
                              </NavigationMenuLink>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ) : (
                  <NavigationMenuItem key={item.title}>
                    <Link href={item.href} legacyBehavior passHref>
                      <NavigationMenuLink className={clsx(
                        "px-4 py-2 rounded-md transition-all duration-200",
                        pathname === item.href 
                          ? "text-blue-400 bg-gray-800/60" 
                          : "text-white hover:text-blue-400 hover:bg-gray-800/60"
                      )}>
                        {item.title}
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                )
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Boutons d'action */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          <Button 
            onClick={navigateToDemo} 
            variant="ghost" 
            className="hidden sm:flex text-white hover:text-blue-400 hover:bg-gray-800/60 px-3 py-1.5 sm:px-4 sm:py-2 h-9"
          >
            Voir la démo
          </Button>
          
          <Button 
            onClick={navigateToLogin}
            variant="default"
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm sm:text-base px-4 sm:px-6 h-9 transition-all flex items-center justify-center"
          >
            <span className="hidden xs:inline">Se connecter</span>
            <span className="xs:hidden">Login</span>
          </Button>

          {/* Menu mobile */}
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                className="md:hidden text-gray-400 hover:text-white hover:bg-gray-800/60 h-9 w-9 flex items-center justify-center"
              >
                <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-gray-900 border-r border-gray-800 w-4/5 sm:w-80 p-0">
              <SheetHeader className="p-4 border-b border-gray-800">
                <SheetTitle className="text-white flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">GF</span>
                    </div>
                    <span>GoFid</span>
                  </div>
                  <SheetClose className="rounded-full p-1 hover:bg-gray-800 transition-colors">
                    <X className="h-5 w-5 text-gray-400" />
                  </SheetClose>
                </SheetTitle>
              </SheetHeader>
              
              <div className="py-2 px-1 overflow-y-auto max-h-[calc(100vh-150px)]">
                {navigationItems.map((item) => (
                  <div key={item.title} className="border-b border-gray-800/60 mb-1">
                    <button
                      onClick={() => handleMobileNavigation(item.href)}
                      className={clsx(
                        "w-full text-left py-3 px-4 rounded-lg transition-colors",
                        pathname === item.href
                          ? "text-blue-400 bg-gray-800/60"
                          : "text-white hover:text-blue-400 hover:bg-gray-800/60"
                      )}
                    >
                      {item.title}
                    </button>
                    
                    {item.subItems && (
                      <div className="ml-4 mt-1 space-y-1 pb-2">
                        {item.subItems.map((subItem) => (
                          <button
                            key={subItem.title}
                            onClick={() => handleMobileNavigation(subItem.href)}
                            className={clsx(
                              "w-full text-left py-2 px-4 text-sm rounded-lg transition-colors",
                              pathname === subItem.href
                                ? "text-blue-400 bg-gray-800/60"
                                : "text-gray-400 hover:text-blue-400 hover:bg-gray-800/60"
                            )}
                          >
                            <div>{subItem.title}</div>
                            <div className="text-xs text-gray-500">{subItem.description}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800 bg-gray-900">
                <div className="space-y-3">
                  <Button 
                    onClick={() => {
                      navigateToDemo();
                      setIsSheetOpen(false);
                    }}
                    variant="outline"
                    className="w-full text-white border-gray-700 hover:bg-gray-800/60"
                  >
                    Voir la démo
                  </Button>
                  <Button 
                    onClick={() => {
                      navigateToLogin();
                      setIsSheetOpen(false);
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Se connecter
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}