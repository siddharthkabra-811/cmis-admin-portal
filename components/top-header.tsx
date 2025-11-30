"use client";

// import React from "react"
import React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function TopHeader() {
  const router = useRouter();
  const [username, setUsername] = useState("");

  // Get username from auth
  React.useEffect(() => {
    const auth = localStorage.getItem("token");
    if (auth) {
      setUsername("Hello");
    }
    // TODO: Update page routing logic here when user is authenticated and try to access /
    // TODO: Username logic here when user is authenticated
  }, []);

  const handleLogout = () => {    
    localStorage.removeItem("token");
    router.push("/");
  };

  return (
    <header className="border-b border-border bg-card px-8 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold">Welcome back!</h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" size="sm" className="gap-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                {username.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline text-sm">{username}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {/* <DropdownMenuItem className="gap-2">
              <User className="h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator /> */}
            <DropdownMenuItem
              onClick={handleLogout}
              className="gap-2 text-destructive cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
