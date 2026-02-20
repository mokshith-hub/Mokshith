import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Activity, LayoutDashboard, LogOut, User, Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";

export function Navbar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const NavItems = () => (
    <>
      <Link href="/dashboard">
        <div className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors cursor-pointer ${location === '/dashboard' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}>
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </div>
      </Link>
      <Link href="/tests">
        <div className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors cursor-pointer ${location === '/tests' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}>
          <Activity className="w-4 h-4" />
          <span>New Test</span>
        </div>
      </Link>
    </>
  );

  return (
    <nav className="border-b bg-card sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard">
              <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
                <div className="bg-primary p-1.5 rounded-lg">
                  <Activity className="h-6 w-6 text-primary-foreground" />
                </div>
                <span className="font-display font-bold text-xl tracking-tight">ATHLETE<span className="text-primary">AI</span></span>
              </div>
            </Link>
            
            <div className="hidden md:flex ml-10 space-x-2">
              <NavItems />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="bg-muted p-2 rounded-full">
                  <User className="w-4 h-4" />
                </div>
                <span className="font-medium">{user.firstName || user.email}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => logout()} className="text-muted-foreground hover:text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>

            {/* Mobile Menu */}
            <div className="md:hidden">
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <div className="flex flex-col gap-6 mt-6">
                    <div className="flex items-center gap-3 pb-6 border-b">
                      <div className="bg-muted p-3 rounded-full">
                        <User className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-medium">{user.firstName || 'Athlete'}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <NavItems />
                    </div>
                    <div className="mt-auto pt-6 border-t">
                      <Button variant="destructive" className="w-full justify-start" onClick={() => logout()}>
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
