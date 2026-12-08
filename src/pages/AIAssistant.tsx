import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Bot, Eraser, Send, User } from "lucide-react";
import LayoutShell from "@/components/LayoutShell";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { generateGeminiText, supportInstruction } from "@/lib/gemini";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

const chatKey = "neurolink_ai_chat_history";

const starterMessages: ChatMessage[] = [
  {
    role: "assistant",
    content:
      "Hi, I am here to offer educational autism support in simple, practical language. What would you like help thinking through today?",
    createdAt: new Date().toISOString(),
  },
];

const AIAssistant = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(chatKey) || "[]");
      return Array.isArray(saved) && saved.length ? saved : starterMessages;
    } catch {
      return starterMessages;
    }
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    localStorage.setItem(chatKey, JSON.stringify(messages));
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMessage: ChatMessage = { role: "user", content: trimmed, createdAt: new Date().toISOString() };
    const history = [...messages, userMessage].slice(-10);
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const historyText = history.map((message) => `${message.role}: ${message.content}`).join("\n\n");
      const reply = await generateGeminiText(
        `${supportInstruction}

Conversation history:
${historyText}

Respond to the latest user message with Markdown formatting when helpful.`,
      );
      setMessages((current) => [...current, { role: "assistant", content: reply, createdAt: new Date().toISOString() }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reach the AI assistant.");
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages(starterMessages);
    setError("");
    localStorage.removeItem(chatKey);
  };

  return (
    <LayoutShell title="AI Assistant" bgClass="bg-background">
      <Card className="mx-auto flex min-h-[70vh] max-w-4xl flex-col bg-white/85 shadow-soft backdrop-blur-sm">
        <CardHeader className="flex-row items-center justify-between gap-4 border-b">
          <div>
            <CardTitle>Autism Support Assistant</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Educational guidance only, not a diagnosis.</p>
          </div>
          <Button variant="outline" onClick={clearChat}>
            <Eraser className="h-4 w-4" /> Clear Chat
          </Button>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-4 p-4">
          <div className="max-h-[55vh] flex-1 space-y-4 overflow-y-auto rounded-lg bg-muted/30 p-3">
            {messages.map((message, index) => {
              const isUser = message.role === "user";
              return (
                <div key={`${message.createdAt}-${index}`} className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
                  {!isUser && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}
                  <div
                    className={`prose prose-sm max-w-[82%] rounded-lg px-4 py-3 shadow-sm ${
                      isUser ? "bg-primary text-primary-foreground prose-p:text-primary-foreground" : "bg-white text-foreground"
                    }`}
                  >
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                  {isUser && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary/70 text-secondary-foreground">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-lg bg-white px-4 py-3 shadow-sm">
                  <LoadingSpinner label="Assistant is typing" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && <p className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">{error}</p>}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask about routines, communication ideas, sensory supports, or next steps..."
              className="min-h-20"
            />
            <Button onClick={sendMessage} disabled={loading || !input.trim()} className="sm:self-end">
              <Send className="h-4 w-4" /> Send
            </Button>
          </div>
        </CardContent>
      </Card>
    </LayoutShell>
  );
};

export default AIAssistant;
