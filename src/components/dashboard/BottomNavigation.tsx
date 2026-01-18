import { Link, useLocation } from "react-router-dom";
import { Heart, Activity, Stethoscope, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  color: string;
  activeColor: string;
}

const navItems: NavItem[] = [
  {
    icon: Heart,
    label: "Health",
    path: "/health-history",
    color: "text-rose-400",
    activeColor: "text-rose-500 bg-rose-500/15",
  },
  {
    icon: Activity,
    label: "Reports",
    path: "/clinical-reports",
    color: "text-blue-400",
    activeColor: "text-blue-500 bg-blue-500/15",
  },
  {
    icon: Stethoscope,
    label: "Surgery",
    path: "/surgery-history",
    color: "text-emerald-400",
    activeColor: "text-emerald-500 bg-emerald-500/15",
  },
  {
    icon: ShieldAlert,
    label: "Allergies",
    path: "/allergies",
    color: "text-amber-400",
    activeColor: "text-amber-500 bg-amber-500/15",
  },
];

const BottomNavigation = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border/50 shadow-elevated safe-area-inset-bottom">
      <div className="flex items-center justify-around h-16 px-2 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-4 rounded-xl transition-all duration-300",
                isActive
                  ? item.activeColor
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "w-6 h-6 transition-transform duration-200",
                  isActive && "scale-110"
                )}
              />
              <span
                className={cn(
                  "text-[10px] font-medium",
                  isActive && "font-semibold"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNavigation;