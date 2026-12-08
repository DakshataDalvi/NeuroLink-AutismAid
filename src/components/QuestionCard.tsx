import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface QuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  question: string;
  options: Array<{ label: string; value: string }>;
  selected?: string;
  error?: string;
  onSelect: (value: string) => void;
  actions: React.ReactNode;
}

const QuestionCard = ({
  questionNumber,
  totalQuestions,
  question,
  options,
  selected,
  error,
  onSelect,
  actions,
}: QuestionCardProps) => {
  const progress = (questionNumber / totalQuestions) * 100;

  return (
    <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
      <CardHeader>
        <CardDescription>
          Question {questionNumber} of {totalQuestions}
        </CardDescription>
        <CardTitle className="text-xl leading-snug sm:text-2xl">{question}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <Progress value={progress} className="h-3" />
        <div className="grid gap-3">
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => onSelect(option.value)}
              className={`rounded-lg border p-4 text-left text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-ring/40 sm:text-base ${
                selected === option.value
                  ? "border-primary bg-primary/15 text-foreground shadow-sm"
                  : "border-border bg-white/70 text-foreground hover:bg-muted/60"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        {error && <p className="text-sm font-medium text-destructive">{error}</p>}
        {actions}
      </CardContent>
    </Card>
  );
};

export default QuestionCard;
