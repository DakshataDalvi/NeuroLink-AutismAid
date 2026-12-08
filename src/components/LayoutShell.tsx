import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import AppNavbar from "@/components/AppNavbar";
import BlobBackground from "@/components/BlobBackground";
import DisclaimerBanner from "@/components/DisclaimerBanner";

interface LayoutShellProps {
  children: React.ReactNode;
  title: string;
  bgClass?: string;
  backTo?: string;
}

const LayoutShell = ({ children, title, bgClass = "bg-background", backTo }: LayoutShellProps) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1); // Go to previous page
    }
  };

  return (
    <div className={`relative min-h-screen overflow-hidden ${bgClass}`}>
      <BlobBackground />
      <AppNavbar />
      <DisclaimerBanner />
      <div className="relative z-10 border-b border-border/40 bg-white/65 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <button
            onClick={handleBack}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted/70 transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring/40"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </button>
          <h1 className="text-lg font-bold text-foreground">{title}</h1>
          <Link
            to="/"
            className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg bg-muted/70 transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring/40"
            aria-label="Home"
          >
            <Home className="h-5 w-5 text-foreground" />
          </Link>
        </div>
      </div>
      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
};

export default LayoutShell;
