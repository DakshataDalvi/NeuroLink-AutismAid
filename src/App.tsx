import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import ErrorBoundary from "@/components/ErrorBoundary";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";

const Index = lazy(() => import("./pages/Index.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const AuthPage = lazy(() => import("./pages/AuthPage.tsx"));
const AutismQuiz = lazy(() => import("./pages/AutismQuiz.tsx"));
const Screening = lazy(() => import("./pages/Screening.tsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.tsx"));
const Progress = lazy(() => import("./pages/Progress.tsx"));
const Activities = lazy(() => import("./pages/Activities.tsx"));
const AIAssistant = lazy(() => import("./pages/AIAssistant.tsx"));
const Resources = lazy(() => import("./pages/Resources.tsx"));
const KidsHub = lazy(() => import("./pages/kids/KidsHub.tsx"));
const MemoryGame = lazy(() => import("./pages/kids/MemoryGame.tsx"));
const MoodLogger = lazy(() => import("./pages/kids/MoodLogger.tsx"));
const EmotionGuide = lazy(() => import("./pages/kids/EmotionGuide.tsx"));
const DailyQuiz = lazy(() => import("./pages/kids/DailyQuiz.tsx"));
const StoryGenerator = lazy(() => import("./pages/kids/StoryGenerator.tsx"));
const PatternGame = lazy(() => import("./pages/kids/PatternGame.tsx"));
const AttentionGame = lazy(() => import("./pages/kids/AttentionGame.tsx"));
const ProblemSolving = lazy(() => import("./pages/kids/ProblemSolving.tsx"));
const TeensHub = lazy(() => import("./pages/teens/TeensHub.tsx"));
const ScenarioQuiz = lazy(() => import("./pages/teens/ScenarioQuiz.tsx"));
const CommunicationSkills = lazy(() => import("./pages/teens/CommunicationSkills.tsx"));
const TextToSpeech = lazy(() => import("./pages/teens/TextToSpeech.tsx"));
const BreathingExercise = lazy(() => import("./pages/teens/BreathingExercise.tsx"));
const JournalPage = lazy(() => import("./pages/teens/JournalPage.tsx"));
const GoalTracker = lazy(() => import("./pages/teens/GoalTracker.tsx"));
const ParentDashboard = lazy(() => import("./pages/parent/ParentDashboard.tsx"));
const AutismAwareness = lazy(() => import("./pages/parent/AutismAwareness.tsx"));

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Suspense fallback={<LoadingSpinner label="Loading NeuroLink" className="min-h-screen" />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/quiz" element={<AutismQuiz />} />
                  <Route path="/screening" element={<Screening />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/progress" element={<Progress />} />
                  <Route path="/activities" element={<Activities />} />
                  <Route path="/assistant" element={<AIAssistant />} />
                  <Route path="/resources" element={<Resources />} />
                  <Route path="/kids" element={<KidsHub />} />
                  <Route path="/kids/memory-game" element={<MemoryGame />} />
                  <Route path="/kids/pattern-game" element={<PatternGame />} />
                  <Route path="/kids/attention-game" element={<AttentionGame />} />
                  <Route path="/kids/problem-solving" element={<ProblemSolving />} />
                  <Route path="/kids/mood" element={<MoodLogger />} />
                  <Route path="/kids/emotions" element={<EmotionGuide />} />
                  <Route path="/kids/quiz" element={<DailyQuiz />} />
                  <Route path="/kids/stories" element={<StoryGenerator />} />
                  <Route path="/teens" element={<TeensHub />} />
                  <Route path="/teens/scenarios" element={<ScenarioQuiz />} />
                  <Route path="/teens/communication" element={<CommunicationSkills />} />
                  <Route path="/teens/tts" element={<TextToSpeech />} />
                  <Route path="/teens/breathing" element={<BreathingExercise />} />
                  <Route path="/teens/journal" element={<JournalPage />} />
                  <Route path="/teens/goals" element={<GoalTracker />} />
                  <Route path="/parent" element={<ParentDashboard />} />
                  <Route path="/parent/awareness" element={<AutismAwareness />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
