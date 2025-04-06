"use client";
import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";


import {GofidLogoLongDark} from "./Gofid-logo";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Menu } from "lucide-react";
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

  const navigateToLogin = () => router.push("/login");
  const navigateToDemo = () => router.push("/demo");

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-sm border-b border-gray-800">
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        {/* Logo et navigation principale */}
        <div className="flex items-center space-x-10">
          <Link href="/" className="flex items-center space-x-2 group">
            {/* <div className="w-8 h-8 bg-blue-500 rounded-full group-hover:bg-blue-400 transition-all duration-300 flex items-center justify-center">
              <span className="text-white font-bold text-sm">GF</span>
            </div> */}
            <GofidLogoLongDark width={150} height={50} />
            {/* <span className="text-xl font-bold text-white group-hover:text-blue-400 transition">GoFid</span> */}
          </Link>

          {/* Navigation desktop */}
          <NavigationMenu className="hidden lg:block">
            <NavigationMenuList className="space-x-1">
              {navigationItems.map((item) => (
                item.subItems ? (
                  <NavigationMenuItem key={item.title}>
                    <NavigationMenuTrigger className="bg-transparent text-white hover:text-blue-400 hover:bg-gray-800">
                      {item.title}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="bg-gray-800 border border-gray-700 rounded-lg shadow-xl">
                      <ul className="grid gap-1 p-4 w-[300px]">
                        {item.subItems.map((subItem) => (
                          <li key={subItem.title}>
                            <Link href={subItem.href} legacyBehavior passHref>
                              <NavigationMenuLink className="hover:bg-gray-700 rounded-md p-3 block">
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
                        "px-4 py-2 rounded-md",
                        pathname === item.href 
                          ? "text-blue-400 bg-gray-800" 
                          : "text-white hover:text-blue-400 hover:bg-gray-800"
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
        <div className="flex items-center space-x-4">
          <Button 
            onClick={navigateToDemo} 
            variant="ghost" 
            className="hidden md:flex text-white hover:text-blue-400 hover:bg-gray-800"
          >
            Voir la démo
          </Button>
          
          <Button 
            onClick={navigateToLogin}
            variant="default"
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 transition-all"
          >
            Se connecter
          </Button>

          {/* Menu mobile */}
          <Sheet>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                className="lg:hidden text-gray-400 hover:text-white hover:bg-gray-800"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-gray-900 border-r border-gray-800">
              <SheetHeader>
                <SheetTitle className="text-white flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">GF</span>
                  </div>
                  <span>GoFid</span>
                </SheetTitle>
              </SheetHeader>
              
              <div className="mt-8 space-y-2">
                {navigationItems.map((item) => (
                  <div key={item.title} className="border-b border-gray-800 pb-2">
                    <Link 
                      href={item.href} 
                      className={clsx(
                        "block py-3 px-4 rounded-lg",
                        pathname === item.href
                          ? "text-blue-400 bg-gray-800"
                          : "text-white hover:text-blue-400 hover:bg-gray-800"
                      )}
                    >
                      {item.title}
                    </Link>
                    
                    {item.subItems && (
                      <div className="ml-4 mt-1 space-y-1">
                        {item.subItems.map((subItem) => (
                          <Link
                            key={subItem.title}
                            href={subItem.href}
                            className={clsx(
                              "block py-2 px-4 text-sm rounded-lg",
                              pathname === subItem.href
                                ? "text-blue-400 bg-gray-800"
                                : "text-gray-400 hover:text-blue-400 hover:bg-gray-800"
                            )}
                          >
                            {subItem.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-800 space-y-3">
                <Button 
                  onClick={navigateToDemo}
                  variant="outline"
                  className="w-full text-white border-gray-700 hover:bg-gray-800"
                >
                  Voir la démo
                </Button>
                <Button 
                  onClick={navigateToLogin}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Se connecter
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}