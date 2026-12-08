import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Clock, Moon, RefreshCcw, Send, Sun, Sunrise, Sunset } from "lucide-react";
import LayoutShell from "@/components/LayoutShell";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateGeminiText } from "@/lib/gemini";

const timelineSections = [
  { title: "Morning Activities", icon: Sunrise },
  { title: "Afternoon Activities", icon: Sun },
  { title: "Evening Activities", icon: Sunset },
  { title: "Night Activities", icon: Moon },
];

const extractSection = (report: string, title: string) => {
  const start = report.search(new RegExp(`(?:^|\\n)\\s*(?:[-*#\\d.\\s]*)${title}\\s*:?`, "i"));
  if (start === -1) return "";
  const next = timelineSections
    .filter((section) => section.title !== title)
    .map((section) => report.slice(start + title.length).search(new RegExp(`(?:^|\\n)\\s*(?:[-*#\\d.\\s]*)${section.title}\\s*:?`, "i")))
    .filter((index) => index > -1)
    .sort((a, b) => a - b)[0];
  const bodyStart = report.slice(start).indexOf("\n");
  const content = bodyStart === -1 ? report.slice(start + title.length) : report.slice(start + bodyStart + 1);
  return next ? content.slice(0, next).trim() : content.trim();
};

const Activities = () => {
  const [form, setForm] = useState({
    age: "",
    interests: "",
    communicationLevel: "",
    sensoryPreference: "",
    attentionSpan: "",
  });
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  };

  const generatePlan = async () => {
    if (Object.values(form).some((value) => !value.trim())) {
      setError("Please complete all fields before generating the daily plan.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const text = await generateGeminiText(`
Create a personalized daily activity planner for a child.

Age: ${form.age}
Interests: ${form.interests}
Communication Level: ${form.communicationLevel}
Sensory Preference: ${form.sensoryPreference}
Attention Span: ${form.attentionSpan}

Generate exactly these sections:
- Morning Activities
- Afternoon Activities
- Evening Activities
- Night Activities

Use short, practical bullet points and include gentle transitions between activities.
`);
      setReport(text);
      localStorage.setItem("neurolink_activity_plan", JSON.stringify({ form, report: text, savedAt: new Date().toISOString() }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate the activity plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LayoutShell title="Daily Activity Planner" bgClass="bg-background">
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Personalized Daily Activity Planner</CardTitle>
            <CardDescription>Share a few details to generate a gentle day plan.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input id="age" inputMode="numeric" value={form.age} onChange={(event) => updateField("age", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interests">Interests</Label>
              <Textarea id="interests" value={form.interests} onChange={(event) => updateField("interests", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="communication">Communication Level</Label>
              <Input
                id="communication"
                placeholder="Nonverbal, emerging speech, verbal, AAC..."
                value={form.communicationLevel}
                onChange={(event) => updateField("communicationLevel", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sensory">Sensory Preference</Label>
              <Input
                id="sensory"
                placeholder="Calm spaces, movement, tactile play..."
                value={form.sensoryPreference}
                onChange={(event) => updateField("sensoryPreference", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="attention">Attention Span</Label>
              <Input
                id="attention"
                placeholder="5 minutes, 15 minutes, varies..."
                value={form.attentionSpan}
                onChange={(event) => updateField("attentionSpan", event.target.value)}
              />
            </div>
            {error && <p className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">{error}</p>}
            <Button onClick={generatePlan} disabled={loading} className="w-full">
              {loading ? <LoadingSpinner label="Generating" className="text-primary-foreground" /> : <><Send className="h-4 w-4" /> Generate Plan</>}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {loading && (
            <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
              <CardContent className="p-8">
                <LoadingSpinner label="Gemini is building the daily timeline..." />
              </CardContent>
            </Card>
          )}

          {!loading && !report && (
            <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
              <CardContent className="flex min-h-72 flex-col items-center justify-center p-8 text-center">
                <Clock className="mb-4 h-12 w-12 text-primary" />
                <h2 className="text-xl font-bold text-foreground">Your timeline will appear here</h2>
                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                  The plan will organize supportive activities across morning, afternoon, evening, and night.
                </p>
              </CardContent>
            </Card>
          )}

          {report && (
            <>
              <div className="flex justify-end">
                <Button variant="outline" onClick={generatePlan} disabled={loading}>
                  <RefreshCcw className="h-4 w-4" /> Regenerate
                </Button>
              </div>
              <div className="space-y-4">
                {timelineSections.map((section, index) => {
                  const Icon = section.icon;
                  return (
                    <Card key={section.title} className="relative overflow-hidden bg-white/85 shadow-soft backdrop-blur-sm">
                      <CardContent className="flex gap-4 p-5">
                        <div className="flex flex-col items-center">
                          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
                            <Icon className="h-5 w-5" />
                          </div>
                          {index < timelineSections.length - 1 && <div className="mt-3 h-full min-h-12 w-px bg-border" />}
                        </div>
                        <div className="prose prose-sm max-w-none text-muted-foreground">
                          <h3 className="mt-0 text-lg text-foreground">{section.title}</h3>
                          <ReactMarkdown>{extractSection(report, section.title) || "Included in the generated plan."}</ReactMarkdown>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </LayoutShell>
  );
};

export default Activities;
