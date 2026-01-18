import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, LogOut, Bell, Settings, Edit, QrCode } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import bodycloneLogo from "@/assets/bodyclone-logo.jpeg";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QRCodeSVG } from "qrcode.react";

interface NavbarProps {
  onEditProfile?: () => void;
  userId?: string;
  userName?: string;
}

const Navbar = ({ onEditProfile, userId, userName }: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();
  
  const isActive = (path: string) => location.pathname === path;
  const isDashboard = location.pathname === "/dashboard";

  const qrValue = userId ? `bodyclone://patient/${userId}` : "";

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3 group">
              <img 
                src={bodycloneLogo} 
                alt="BodyClone" 
                className="w-10 h-10 rounded-xl shadow-glow transition-transform group-hover:scale-105 object-cover" 
              />
              <span className="font-display font-bold text-xl text-foreground">
                Body<span className="text-primary">Clone</span>
              </span>
            </Link>

            {/* Navigation links removed - using bottom navigation instead */}

            <div className="hidden md:flex items-center gap-2">
              {user && isDashboard && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full"
                    onClick={() => setQrDialogOpen(true)}
                    title="My QR Code"
                  >
                    <QrCode className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="rounded-full" title="Reminders">
                    <Bell className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="rounded-full" title="Settings">
                    <Settings className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full"
                    onClick={onEditProfile}
                    title="Edit Profile"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </>
              )}
              {user ? (
                <Button variant="ghost" size="sm" onClick={signOut}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              ) : (
                <>
                  <Link to="/auth"><Button variant="ghost" size="sm">Sign In</Button></Link>
                  <Link to="/auth?mode=signup"><Button variant="default" size="sm">Get Started</Button></Link>
                </>
              )}
            </div>

            {/* Mobile: Action icons + Menu */}
            <div className="md:hidden flex items-center gap-1">
              {user && isDashboard && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full w-8 h-8"
                    onClick={() => setQrDialogOpen(true)}
                  >
                    <QrCode className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="rounded-full w-8 h-8">
                    <Bell className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="rounded-full w-8 h-8">
                    <Settings className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full w-8 h-8"
                    onClick={onEditProfile}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </>
              )}
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {isOpen && (
            <div className="md:hidden py-4 space-y-2 animate-slide-up">
              <div className="pt-2 border-t border-border flex gap-2">
                {user ? (
                  <Button variant="outline" className="w-full" onClick={() => { signOut(); setIsOpen(false); }}>
                    <LogOut className="w-4 h-4 mr-2" />Sign Out
                  </Button>
                ) : (
                  <>
                    <Link to="/auth" className="flex-1" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="w-full">Sign In</Button>
                    </Link>
                    <Link to="/auth?mode=signup" className="flex-1" onClick={() => setIsOpen(false)}>
                      <Button variant="default" className="w-full">Sign Up</Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* QR Code Dialog */}
      <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">My Patient QR Code</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="p-4 bg-white rounded-xl shadow-lg">
              <QRCodeSVG
                value={qrValue}
                size={200}
                level="H"
                includeMargin
              />
            </div>
            <p className="text-sm text-muted-foreground text-center">
              {userName || "User"}
            </p>
            <p className="text-xs text-muted-foreground text-center">
              Scan to access patient records
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Navbar;