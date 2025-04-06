'use client';

import { Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export function Navbar() {
  return (
    <header className="fixed top-0 right-0 md:left-64 pl-15 md:pl-10 z-20 bg-white border-b h-20 flex items-center px-10">
      <div className="flex items-center justify-between w-full">
        <div className="w-full max-w-md">
          <Input placeholder="Rechercher..." />
        </div>
        <div className="flex items-center gap-4">
          <Link href="/notifications">
            <Button variant="ghost" size="icon" className="hover:bg-gray-100 focus:ring-2 focus:ring-gray-300">
              <Bell className="h-12 w-12 text-gray-600 hover:text-gray-800" />
            </Button>
          </Link>
          <Link href="/profile">
            <Button variant="ghost" size="icon" className="hover:bg-gray-100 focus:ring-2 focus:ring-gray-300">
              <User className="h-20 w-20 text-gray-600 hover:text-gray-800" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}