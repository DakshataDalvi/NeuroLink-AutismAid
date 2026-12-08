import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const LoadingSpinner = ({ label = "Loading", className = "" }: { label?: string; className?: string }) => (
  <div className={cn("flex items-center justify-center gap-3 text-sm font-medium text-muted-foreground", className)}>
    <Loader2 className="h-5 w-5 animate-spin text-primary" />
    <span>{label}</span>
  </div>
);

export default LoadingSpinner;
