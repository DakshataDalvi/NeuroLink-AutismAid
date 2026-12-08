import { useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Heart,
  Lightbulb,
  MessageCircle,
  Shield,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import AppNavbar from "@/components/AppNavbar";
import BlobBackground from "@/components/BlobBackground";
import DisclaimerBanner from "@/components/DisclaimerBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useT } from "@/hooks/useT";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55 },
};

const FeatureCard = ({
  title,
  description,
  icon: Icon,
  to,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  to: string;
}) => (
  <motion.div {...fadeUp}>
    <Link
      to={to}
      className="group block h-full rounded-lg border bg-white/85 p-6 shadow-soft backdrop-blur-sm transition-all hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary/40"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/15 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-bold text-foreground">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
    </Link>
  </motion.div>
);

const Index = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const tr = useT();

  useEffect(() => {
    if (location.hash) {
      document.querySelector(location.hash)?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash]);

  const workflow = [
    "User",
    "Autism Screening",
    "Risk Assessment",
    "Gemini AI",
    "Personalized Report",
    "Daily Activities",
    "Progress Tracking",
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <BlobBackground />
      <AppNavbar />
      <DisclaimerBanner />

      <header className="relative z-10 px-6 pb-16 pt-16 text-center md:pb-20 md:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="mx-auto max-w-4xl"
        >
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border bg-white/85 px-4 py-2 text-sm font-semibold text-primary shadow-card">
            <Sparkles className="h-4 w-4" /> AI-assisted autism education and family support
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">{tr.appName}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            {tr.appDescription} Screen traits, generate supportive reports, plan daily activities, and monitor progress
            from one responsive dashboard.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={() => navigate("/screening")}>
              <ClipboardCheck className="h-5 w-5" /> Start Screening
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/assistant")}>
              <MessageCircle className="h-5 w-5" /> Open AI Assistant
            </Button>
          </div>
        </motion.div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl space-y-20 px-6 pb-20">
        <section id="features">
          <motion.div {...fadeUp} className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-foreground">Features</h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground">
              Practical tools for families, educators, and caregivers.
            </p>
          </motion.div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <FeatureCard title="Screening" description="AQ-10 inspired educational screening with scoring and reports." icon={ClipboardCheck} to="/screening" />
            <FeatureCard title="AI Assistant" description="Supportive chat for routines, communication, and sensory ideas." icon={MessageCircle} to="/assistant" />
            <FeatureCard title="Activities" description="Gemini-generated daily activity plans based on child needs." icon={Lightbulb} to="/activities" />
            <FeatureCard title="Analytics" description="Risk distribution, progress graphs, and screening trends." icon={BarChart3} to="/dashboard" />
          </div>
        </section>

        <section id="how-it-works">
          <motion.div {...fadeUp} className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-foreground">How AI Helps</h2>
          </motion.div>
          <div className="grid gap-3 md:grid-cols-7">
            {workflow.map((step, index) => (
              <motion.div key={step} {...fadeUp} className="flex items-center gap-3 md:flex-col">
                <Card className="w-full bg-white/85 shadow-soft backdrop-blur-sm">
                  <CardContent className="flex min-h-24 items-center justify-center p-4 text-center font-bold text-foreground">
                    {step}
                  </CardContent>
                </Card>
                {index < workflow.length - 1 && <div className="text-2xl font-bold text-primary md:rotate-90">↓</div>}
              </motion.div>
            ))}
          </div>
        </section>

        <section id="benefits" className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <motion.div {...fadeUp}>
            <h2 className="text-3xl font-bold text-foreground">Benefits</h2>
            <div className="mt-6 grid gap-3">
              {[
                "Organizes screening insights without replacing clinical judgment.",
                "Turns child details into practical home and school support ideas.",
                "Keeps progress visible through local charts and previous scores.",
                "Works on Vercel using browser storage and static app patterns.",
              ].map((benefit) => (
                <div key={benefit} className="flex gap-3 rounded-lg bg-white/85 p-4 shadow-card">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <p className="text-sm leading-relaxed text-muted-foreground">{benefit}</p>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div {...fadeUp} className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
            <FeatureCard title={tr.kids} description={tr.kidsDesc} icon={Star} to="/kids" />
            <FeatureCard title={tr.teens} description={tr.teensDesc} icon={Brain} to="/teens" />
            <FeatureCard title={tr.parents} description={tr.parentsDesc} icon={Shield} to={user ? "/parent" : "/auth"} />
          </motion.div>
        </section>

        <section id="testimonials">
          <motion.div {...fadeUp} className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-foreground">Testimonials</h2>
          </motion.div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              ["Parent", "The daily plan helped us make mornings calmer and more predictable."],
              ["Teacher", "The recommendations gave our classroom team a shared starting point."],
              ["Caregiver", "Progress charts made follow-up conversations much easier."],
            ].map(([role, quote]) => (
              <motion.div key={role} {...fadeUp}>
                <Card className="h-full bg-white/85 shadow-soft backdrop-blur-sm">
                  <CardContent className="p-6">
                    <p className="text-sm leading-relaxed text-muted-foreground">"{quote}"</p>
                    <p className="mt-4 font-bold text-foreground">{role}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        <section id="about" className="grid gap-6 md:grid-cols-3">
          {[
            { icon: Brain, title: tr.cognitiveGrowth, desc: tr.cognitiveGrowthDesc },
            { icon: Heart, title: tr.emotionalAwareness, desc: tr.emotionalAwarenessDesc },
            { icon: Users, title: tr.familyConnected, desc: tr.familyConnectedDesc },
          ].map((feature) => (
            <motion.div key={feature.title} {...fadeUp}>
              <Card className="h-full bg-white/85 shadow-soft backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-primary/15">
                    <feature.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-bold text-foreground">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </section>

        <section id="faqs">
          <motion.div {...fadeUp} className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-foreground">FAQs</h2>
          </motion.div>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ["Can this diagnose autism?", "No. It is an educational tool and should not replace professional assessment."],
              ["Where is data stored?", "Screening and chat history are saved in this browser using localStorage."],
              ["Does it deploy on Vercel?", "Yes. The app uses client-side APIs, static JSON, and browser storage."],
              ["Can families use the reports with professionals?", "Yes, reports can support conversations with qualified clinicians or educators."],
            ].map(([question, answer]) => (
              <motion.div key={question} {...fadeUp}>
                <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
                  <CardContent className="p-5">
                    <h3 className="font-bold text-foreground">{question}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{answer}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        <section id="contact" className="rounded-lg bg-primary px-6 py-10 text-center text-primary-foreground shadow-soft">
          <motion.div {...fadeUp}>
            <h2 className="text-3xl font-bold">Start with a supportive screening</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm opacity-90">
              Use NeuroLink AutismAid to organize observations, generate educational guidance, and track progress.
            </p>
            <Button className="mt-6 bg-white text-primary hover:bg-white/90" onClick={() => navigate("/screening")}>
              Begin Now
            </Button>
          </motion.div>
        </section>
      </main>

      <footer className="relative z-10 border-t bg-white/80 px-6 py-8 text-center text-sm text-muted-foreground backdrop-blur-sm">
        <p className="font-semibold text-foreground">NeuroLink AutismAid</p>
        <p className="mt-2">AI-assisted educational support. Always consult qualified professionals for diagnosis and treatment.</p>
      </footer>
    </div>
  );
};

export default Index;
