'use client';

import { Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Navbar() {
  return (
    <header className="fixed top-0 right-0 left-64 z-20 bg-white border-b h-16 flex items-center px-6">
      <div className="flex items-center justify-between w-full">
        <div className="w-full max-w-md">
          <Input placeholder="Rechercher..." />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <User className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}