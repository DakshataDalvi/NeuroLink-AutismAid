import { Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import LanguageSelector from "@/components/LanguageSelector";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Screening", to: "/screening" },
  { label: "AI Assistant", to: "/assistant" },
  { label: "Activities", to: "/activities" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Progress", to: "/progress" },
  { label: "Resources", to: "/resources" },
  { label: "About", to: "/#about" },
  { label: "Contact", to: "/#contact" },
];

const AppNavbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const linkClass = (to: string) =>
    cn(
      "rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/40",
      location.pathname === to && "bg-primary/15 text-primary",
    );

  return (
    <nav className="sticky top-0 z-40 border-b border-border/60 bg-white/90 shadow-card backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-md px-2 py-1 text-lg font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          aria-label="NeuroLink AutismAid home"
        >
          <Sparkles className="h-5 w-5" />
          <span>NeuroLink</span>
        </Link>

        <div className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink key={item.label} to={item.to} className={() => linkClass(item.to)}>
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <LanguageSelector />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-muted/70 text-foreground transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/40 lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t bg-white px-4 pb-4 lg:hidden">
          <div className="grid gap-1 pt-3">
            {navItems.map((item) => (
              <NavLink key={item.label} to={item.to} onClick={() => setOpen(false)} className={() => linkClass(item.to)}>
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default AppNavbar;
