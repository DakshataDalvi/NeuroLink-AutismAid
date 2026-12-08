import { ShieldAlert } from "lucide-react";

const DisclaimerBanner = () => (
  <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-amber-950">
    <div className="mx-auto flex max-w-7xl items-start gap-2 text-xs leading-relaxed sm:items-center sm:text-sm">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
      <p>
        NeuroLink AutismAid is an AI-assisted educational platform. It does not replace licensed healthcare
        professionals. Always consult qualified medical experts for diagnosis and treatment.
      </p>
    </div>
  </div>
);

export default DisclaimerBanner;
