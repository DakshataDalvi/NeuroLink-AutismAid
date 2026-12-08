import { useMemo, useState } from "react";
import jsPDF from "jspdf";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCcw,
  ShieldCheck,
} from "lucide-react";
import LayoutShell from "@/components/LayoutShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { saveLocalScreening } from "@/lib/screeningAnalytics";

type RiskLevel = "Low Risk" | "Moderate Risk" | "High Risk";
type ScreeningStep = "details" | "questions" | "results";

interface ChildDetails {
  age: string;
  gender: string;
  parentConcern: string;
  symptoms: string;
}

interface ScreeningQuestion {
  id: number;
  text: string;
  scoring: "agree" | "disagree";
}

const questions: ScreeningQuestion[] = [
  {
    id: 1,
    text: "The child often notices small sounds when others do not.",
    scoring: "agree",
  },
  {
    id: 2,
    text: "The child usually concentrates more on the whole picture than on small details.",
    scoring: "disagree",
  },
  {
    id: 3,
    text: "The child finds it easy to do more than one thing at once.",
    scoring: "disagree",
  },
  {
    id: 4,
    text: "When interrupted, the child can quickly switch back to what they were doing.",
    scoring: "disagree",
  },
  {
    id: 5,
    text: "The child finds it easy to understand what someone is thinking or feeling from their face.",
    scoring: "disagree",
  },
  {
    id: 6,
    text: "The child finds it easy to work out what people mean when they are talking.",
    scoring: "disagree",
  },
  {
    id: 7,
    text: "The child notices patterns, routines, or sequences very quickly.",
    scoring: "agree",
  },
  {
    id: 8,
    text: "The child finds it easy to make new friends or join group play.",
    scoring: "disagree",
  },
  {
    id: 9,
    text: "The child enjoys collecting information about categories of things, such as vehicles, animals, or schedules.",
    scoring: "agree",
  },
  {
    id: 10,
    text: "The child finds it easy to imagine how another person may feel in a situation.",
    scoring: "disagree",
  },
];

const options = [
  { label: "Definitely agree", value: "definitely_agree", type: "agree" },
  { label: "Slightly agree", value: "slightly_agree", type: "agree" },
  { label: "Slightly disagree", value: "slightly_disagree", type: "disagree" },
  { label: "Definitely disagree", value: "definitely_disagree", type: "disagree" },
] as const;

const systemPrompt = `You are an Autism Support Assistant.

Do not diagnose autism.

Only provide educational guidance.

Provide supportive and empathetic responses.

Recommend consulting professionals whenever appropriate.

Generate:
- Personalized Summary
- Possible Observations
- Home Activities
- Communication Tips
- School Recommendations
- Sensory Support Suggestions
- Next Steps
- Encouraging Message`;

const storageKey = "neurolink_screening_result";

const emptyDetails: ChildDetails = {
  age: "",
  gender: "",
  parentConcern: "",
  symptoms: "",
};

const getRiskLevel = (score: number): RiskLevel => {
  if (score <= 3) return "Low Risk";
  if (score <= 6) return "Moderate Risk";
  return "High Risk";
};

const getRiskExplanation = (riskLevel: RiskLevel) => {
  if (riskLevel === "Low Risk") {
    return "Responses show fewer autism-associated traits on this short educational screener. Keep observing development and discuss any ongoing concerns with a trusted professional.";
  }

  if (riskLevel === "Moderate Risk") {
    return "Responses show some autism-associated traits that may benefit from closer observation, supportive routines, and a conversation with a pediatrician or developmental specialist.";
  }

  return "Responses show several autism-associated traits on this brief screener. This is not a diagnosis, but it would be appropriate to consult a qualified clinician for a full developmental assessment.";
};

const scoreAnswer = (question: ScreeningQuestion, value?: string) => {
  const selected = options.find((option) => option.value === value);
  return selected?.type === question.scoring ? 1 : 0;
};

const formatPrompt = (details: ChildDetails, score: number, riskLevel: RiskLevel) => `
Child details:
- Age: ${details.age}
- Gender: ${details.gender}
- Parent Concern: ${details.parentConcern}
- Symptoms: ${details.symptoms}
- Screening Score: ${score}/10
- Risk Level: ${riskLevel}

Please generate the requested educational report in clear sections. Keep it practical, warm, and non-diagnostic.
`;

const parseReportSections = (text: string) => {
  const sectionTitles = [
    "Personalized Summary",
    "Possible Observations",
    "Home Activities",
    "Communication Tips",
    "School Recommendations",
    "Sensory Support Suggestions",
    "Next Steps",
    "Encouraging Message",
  ];

  return sectionTitles.map((title, index) => {
    const nextTitle = sectionTitles[index + 1];
    const start = text.search(new RegExp(`(?:^|\\n)\\s*(?:[-*#\\d.\\s]*)${title}\\s*:?`, "i"));
    if (start === -1) return { title, body: "" };

    const sliced = text.slice(start);
    const headingEnd = sliced.indexOf("\n");
    const bodyStart = headingEnd === -1 ? title.length : headingEnd + 1;
    const next = nextTitle
      ? sliced.slice(bodyStart).search(new RegExp(`(?:^|\\n)\\s*(?:[-*#\\d.\\s]*)${nextTitle}\\s*:?`, "i"))
      : -1;
    const body = next === -1 ? sliced.slice(bodyStart) : sliced.slice(bodyStart, bodyStart + next);

    return {
      title,
      body: body.replace(/\*\*/g, "").replace(/^\s*[-*]\s?/gm, "- ").trim(),
    };
  });
};

const Screening = () => {
  const [step, setStep] = useState<ScreeningStep>("details");
  const [details, setDetails] = useState<ChildDetails>(emptyDetails);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [validationError, setValidationError] = useState("");
  const [aiReport, setAiReport] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const score = useMemo(
    () => questions.reduce((total, question) => total + scoreAnswer(question, answers[question.id]), 0),
    [answers],
  );
  const riskLevel = getRiskLevel(score);
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const activeQuestion = questions[currentQuestion];
  const reportSections = parseReportSections(aiReport);

  const updateDetails = (field: keyof ChildDetails, value: string) => {
    setDetails((previous) => ({ ...previous, [field]: value }));
    setValidationError("");
  };

  const validateDetails = () => {
    if (!details.age.trim() || !details.gender.trim() || !details.parentConcern.trim() || !details.symptoms.trim()) {
      setValidationError("Please complete all child details before starting the screening.");
      return false;
    }
    return true;
  };

  const startQuestions = () => {
    if (!validateDetails()) return;
    setStep("questions");
  };

  const generateAiReport = async () => {
    setAiLoading(true);
    setAiError("");

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      setAiLoading(false);
      setAiError("Gemini API key is missing. Add VITE_GEMINI_API_KEY to your .env file and retry.");
      return;
    }

    try {
      const model = import.meta.env.VITE_GEMINI_MODEL || "gemini-1.5-flash";
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: formatPrompt(details, score, riskLevel) }],
              },
            ],
            generationConfig: {
              temperature: 0.5,
              maxOutputTokens: 1800,
            },
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Gemini could not generate the report right now.");
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text).join("\n").trim();
      if (!text) throw new Error("Gemini returned an empty report.");
      setAiReport(text);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "Unable to generate the AI report.");
    } finally {
      setAiLoading(false);
    }
  };

  const finishScreening = () => {
    if (!answers[activeQuestion.id]) {
      setValidationError("Please select an answer before submitting.");
      return;
    }

    const result = {
      details,
      score,
      riskLevel,
      explanation: getRiskExplanation(riskLevel),
      answers,
      completedAt: new Date().toISOString(),
    };

    localStorage.setItem(storageKey, JSON.stringify(result));
    saveLocalScreening({
      age: Number(details.age) || 0,
      gender: details.gender,
      score,
      risk: riskLevel,
      date: new Date().toISOString().slice(0, 10),
    });
    setStep("results");
    generateAiReport();
  };

  const nextQuestion = () => {
    if (!answers[activeQuestion.id]) {
      setValidationError("Please select an answer before moving to the next question.");
      return;
    }

    setValidationError("");
    if (currentQuestion === questions.length - 1) {
      finishScreening();
    } else {
      setCurrentQuestion((current) => current + 1);
    }
  };

  const previousQuestion = () => {
    setValidationError("");
    if (currentQuestion > 0) setCurrentQuestion((current) => current - 1);
    else setStep("details");
  };

  const downloadPdf = () => {
    const doc = new jsPDF();
    const margin = 16;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const usableWidth = pageWidth - margin * 2;
    let y = 18;

    const addFooter = () => {
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text("Generated by NeuroLink AutismAid", margin, pageHeight - 14);
      doc.text("This is an AI-assisted educational tool and not a medical diagnosis.", margin, pageHeight - 9);
    };

    const addWrapped = (text: string, size = 11, isHeading = false) => {
      if (y > pageHeight - 28) {
        addFooter();
        doc.addPage();
        y = 18;
      }

      doc.setFontSize(size);
      doc.setTextColor(isHeading ? 35 : 70);
      doc.setFont("helvetica", isHeading ? "bold" : "normal");
      const lines = doc.splitTextToSize(text, usableWidth);
      doc.text(lines, margin, y);
      y += lines.length * (size * 0.45) + (isHeading ? 5 : 4);
    };

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(25);
    doc.text("NeuroLink AutismAid Screening Report", margin, y);
    y += 12;

    addWrapped("Child Details", 13, true);
    addWrapped(`Age: ${details.age}`);
    addWrapped(`Gender: ${details.gender}`);
    addWrapped(`Parent Concern: ${details.parentConcern}`);
    addWrapped(`Symptoms: ${details.symptoms}`);

    addWrapped("Screening Result", 13, true);
    addWrapped(`Screening Score: ${score}/10`);
    addWrapped(`Risk Level: ${riskLevel}`);
    addWrapped(getRiskExplanation(riskLevel));

    addWrapped("Gemini AI Summary", 13, true);
    addWrapped(aiReport || "AI report was not generated.");

    const activities = reportSections.find((section) => section.title === "Home Activities")?.body;
    const school = reportSections.find((section) => section.title === "School Recommendations")?.body;
    const sensory = reportSections.find((section) => section.title === "Sensory Support Suggestions")?.body;
    const nextSteps = reportSections.find((section) => section.title === "Next Steps")?.body;

    addWrapped("Activities", 13, true);
    addWrapped(activities || "See the Gemini AI Summary section.");
    addWrapped("Recommendations", 13, true);
    addWrapped([school, sensory, nextSteps].filter(Boolean).join("\n\n") || "See the Gemini AI Summary section.");
    addFooter();
    doc.save("NeuroLink-AutismAid-Screening-Report.pdf");
  };

  return (
    <LayoutShell title="AQ-10 Screening" bgClass="bg-background">
      {step === "details" && (
        <Card className="mx-auto max-w-3xl bg-white/85 shadow-soft backdrop-blur-sm">
          <CardHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/15">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Autism AQ-10 Inspired Screening</CardTitle>
            <CardDescription>
              Complete these details so the AI report can offer relevant, educational support.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input id="age" inputMode="numeric" value={details.age} onChange={(event) => updateDetails("age", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Input id="gender" value={details.gender} onChange={(event) => updateDetails("gender", event.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="concern">Parent Concern</Label>
              <Textarea
                id="concern"
                value={details.parentConcern}
                onChange={(event) => updateDetails("parentConcern", event.target.value)}
                placeholder="Share what prompted you to take this screening."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="symptoms">Symptoms or Observations</Label>
              <Textarea
                id="symptoms"
                value={details.symptoms}
                onChange={(event) => updateDetails("symptoms", event.target.value)}
                placeholder="Mention communication, sensory, routine, social, or behavior observations."
              />
            </div>
            {validationError && <p className="text-sm font-medium text-destructive">{validationError}</p>}
            <Button onClick={startQuestions} size="lg" className="w-full sm:w-auto">
              Start Screening <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "questions" && (
        <div className="mx-auto max-w-3xl space-y-6">
          <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardDescription>
                    Question {currentQuestion + 1} of {questions.length}
                  </CardDescription>
                  <CardTitle className="mt-2 text-xl leading-snug sm:text-2xl">{activeQuestion.text}</CardTitle>
                </div>
                <div className="rounded-md bg-primary/15 px-3 py-2 text-sm font-semibold text-primary">
                  {Math.round(progress)}%
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <Progress value={progress} className="h-3" />
              <div className="grid gap-3">
                {options.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setAnswers((previous) => ({ ...previous, [activeQuestion.id]: option.value }));
                      setValidationError("");
                    }}
                    className={`rounded-lg border p-4 text-left text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-ring/40 sm:text-base ${
                      answers[activeQuestion.id] === option.value
                        ? "border-primary bg-primary/15 text-foreground shadow-sm"
                        : "border-border bg-white/70 text-foreground hover:bg-muted/60"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {validationError && <p className="text-sm font-medium text-destructive">{validationError}</p>}
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <Button variant="outline" onClick={previousQuestion}>
                  <ArrowLeft className="h-4 w-4" /> Previous
                </Button>
                <Button onClick={nextQuestion}>
                  {currentQuestion === questions.length - 1 ? "Submit Screening" : "Next"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {step === "results" && (
        <div className="space-y-6">
          <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
            <CardHeader>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardDescription>Screening complete</CardDescription>
                  <CardTitle className="mt-2 text-2xl">Your Educational Screening Result</CardTitle>
                </div>
                <Button onClick={downloadPdf} variant="secondary" disabled={aiLoading}>
                  <Download className="h-4 w-4" /> Download PDF Report
                </Button>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-[180px_1fr]">
              <div className="rounded-lg bg-primary/15 p-5 text-center">
                <p className="text-sm font-medium text-muted-foreground">Total Score</p>
                <p className="mt-2 text-5xl font-bold text-primary">{score}</p>
                <p className="mt-1 text-sm text-muted-foreground">out of 10</p>
              </div>
              <div className="rounded-lg border bg-white/70 p-5">
                <div className="mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-bold text-foreground">{riskLevel}</h2>
                </div>
                <p className="leading-relaxed text-muted-foreground">{getRiskExplanation(riskLevel)}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-secondary/40">
                  <Brain className="h-5 w-5 text-secondary-foreground" />
                </div>
                <div>
                  <CardTitle className="text-xl">AI Personalized Report</CardTitle>
                  <CardDescription>Educational guidance generated from the screening details.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {aiLoading && (
                <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg bg-muted/40 p-8 text-center">
                  <Loader2 className="h-9 w-9 animate-spin text-primary" />
                  <p className="font-semibold text-foreground">Generating a supportive report...</p>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Gemini is preparing guidance, activities, recommendations, and next steps.
                  </p>
                </div>
              )}

              {aiError && !aiLoading && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-5">
                  <div className="mb-3 flex items-center gap-2 text-destructive">
                    <AlertCircle className="h-5 w-5" />
                    <p className="font-semibold">Unable to generate AI report</p>
                  </div>
                  <p className="mb-4 text-sm text-muted-foreground">{aiError}</p>
                  <Button onClick={generateAiReport} variant="outline">
                    <RefreshCcw className="h-4 w-4" /> Retry
                  </Button>
                </div>
              )}

              {aiReport && !aiLoading && (
                <div className="grid gap-4 md:grid-cols-2">
                  {reportSections.map((section) => (
                    <div key={section.title} className="rounded-lg border bg-white/75 p-5 shadow-sm">
                      <h3 className="mb-3 text-base font-bold text-foreground">{section.title}</h3>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                        {section.body || "Included in the full report summary."}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </LayoutShell>
  );
};

export default Screening;
