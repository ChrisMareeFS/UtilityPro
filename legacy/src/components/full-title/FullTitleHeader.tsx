import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, User, Home, Crown } from "lucide-react";
import { useState } from "react";
import logoImage from "@/assets/utility-audit-pro-logo.png";

interface FullTitleHeaderProps {
  userName?: string;
  isLoggedIn?: boolean;
  isSubscribed?: boolean;
  onSubscribe?: () => void;
  onHome?: () => void;
}

const FullTitleHeader = ({ userName, isSubscribed = false, onSubscribe, onHome }: FullTitleHeaderProps) => {
  const goHome = () => {
    onHome?.();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed top-0 w-full z-50 border-b border-primary-foreground/10 bg-audit-navy-deep/95 text-primary-foreground shadow-sm backdrop-blur-md">
      <div className="container mx-auto px-4 py-3">
        <nav className="flex items-center justify-between">
          <button type="button" onClick={goHome} className="flex items-center space-x-3 text-left">
            <img
              src={logoImage}
              alt="Utility Audit Pro Logo"
              className="h-10 w-auto object-contain"
            />
            <div className="hidden sm:block">
              <h1 className="text-lg sm:text-xl font-bold text-primary-foreground">
                Utility Audit Pro
              </h1>
            </div>
          </button>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-3">
            {userName && userName !== "Guest" && (
              <div className="flex items-center gap-2 text-sm text-primary-foreground/80">
                <User className="h-4 w-4" />
                <span>{userName}</span>
              </div>
            )}
            {!isSubscribed && (
              <Button
                size="sm"
                onClick={onSubscribe}
                className="flex items-center gap-2 bg-audit-green text-primary-foreground hover:bg-audit-green-deep"
              >
                <Crown className="h-4 w-4" />
                Subscribe
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={goHome}
              className="flex items-center gap-2 border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            >
              <Home className="h-4 w-4" />
              Home
            </Button>
          </div>

          {/* Mobile */}
          <div className="flex items-center gap-2 md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <div className="flex items-center space-x-3 mb-6">
                  <img src={logoImage} alt="Utility Audit Pro Logo" className="h-8 w-auto object-contain" />
                  <span className="font-bold text-foreground">Utility Audit Pro</span>
                </div>
                {userName && userName !== "Guest" && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4 p-2 bg-muted rounded-lg">
                    <User className="h-4 w-4" />
                    <span>{userName}</span>
                  </div>
                )}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => { setIsOpen(false); goHome(); }}
                >
                  <Home className="mr-2 h-4 w-4" />
                  Home
                </Button>
                {!isSubscribed && (
                  <Button
                    className="mt-2 w-full bg-audit-green text-primary-foreground hover:bg-audit-green-deep"
                    onClick={() => { setIsOpen(false); onSubscribe?.(); }}
                  >
                    <Crown className="mr-2 h-4 w-4" />
                    Subscribe
                  </Button>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default FullTitleHeader;
