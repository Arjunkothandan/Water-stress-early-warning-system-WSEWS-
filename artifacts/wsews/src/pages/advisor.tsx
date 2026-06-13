import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSendAdvisorMessage } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Bot, Send, User, Droplet, Loader2, RotateCcw } from "lucide-react";

const QUICK_QUESTIONS = [
  "Will my region face water stress this season?",
  "What happens if rainfall decreases by 30%?",
  "Which crops are safer during water stress?",
  "How can industries reduce water usage?",
  "What actions should governments take for critical alerts?",
  "Explain the AI prediction models used in WSEWS",
  "How do I interpret the water stress score?",
  "What are the best groundwater recharge methods?",
];

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  relatedTopics?: string[];
};

function formatMessage(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const formatted = line
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`(.+?)`/g, '<code class="bg-secondary px-1 py-0.5 rounded text-xs font-mono">$1</code>');

    if (/^[•\-]/.test(line)) {
      return <li key={i} className="ml-4 list-disc" dangerouslySetInnerHTML={{ __html: formatted.slice(1).trim() }} />;
    }
    if (/^\d+\./.test(line)) {
      return <li key={i} className="ml-4 list-decimal" dangerouslySetInnerHTML={{ __html: formatted.replace(/^\d+\.\s*/, "") }} />;
    }
    if (line.trim() === "") return <br key={i} />;
    return <p key={i} className="leading-relaxed" dangerouslySetInnerHTML={{ __html: formatted }} />;
  });
}

export default function Advisor() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hello! I'm the **WSEWS AI Water Advisor** — your expert guide for water security analysis.\n\nI have access to live data from all monitored reservoirs, groundwater levels, rainfall patterns, and predictive models. I can help governments, farmers, industries, and citizens make informed water management decisions.\n\nAsk me anything about water stress, conservation strategies, or policy recommendations.",
      sources: ["WSEWS Knowledge Base v2.0"],
      relatedTopics: ["Water stress risk levels", "Rainfall impact analysis", "Conservation strategies"],
    },
  ]);
  const [input, setInput] = useState("");
  const mutation = useSendAdvisorMessage();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = (text: string) => {
    if (!text.trim() || mutation.isPending) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    mutation.mutate(
      {
        data: {
          message: text.trim(),
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        },
      },
      {
        onSuccess: (data) => {
          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: data.message,
              sources: data.sources,
              relatedTopics: data.relatedTopics,
            },
          ]);
        },
        onError: () => {
          setMessages((prev) => [
            ...prev,
            { id: (Date.now() + 1).toString(), role: "assistant", content: "Sorry, I encountered an error. Please try again." },
          ]);
        },
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="space-y-6 h-[calc(100vh-9rem)] flex flex-col">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Bot className="h-6 w-6 text-primary" />
          AI Water Advisor
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">Context-aware water security guidance powered by live system data.</p>
      </motion.div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Chat area */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Messages */}
          <Card className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${msg.role === "assistant" ? "bg-primary/10 border border-primary/20" : "bg-secondary"}`}>
                    {msg.role === "assistant" ? <Droplet className="h-4 w-4 text-primary" /> : <User className="h-4 w-4 text-muted-foreground" />}
                  </div>
                  <div className={`flex-1 max-w-[85%] ${msg.role === "user" ? "flex flex-col items-end" : ""}`}>
                    <div className={`rounded-xl px-4 py-3 text-sm ${msg.role === "assistant" ? "bg-card border border-border" : "bg-primary text-primary-foreground"}`}>
                      {msg.role === "assistant" ? (
                        <div className="space-y-1">{formatMessage(msg.content)}</div>
                      ) : (
                        <p>{msg.content}</p>
                      )}
                    </div>
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {msg.sources.map((src, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-full bg-secondary text-xs text-muted-foreground">
                            📚 {src}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            {mutation.isPending && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Droplet className="h-4 w-4 text-primary" />
                </div>
                <div className="bg-card border border-border rounded-xl px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {[0, 0.15, 0.3].map((delay, i) => (
                      <motion.span key={i} className="h-2 w-2 rounded-full bg-muted-foreground/40"
                        animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </Card>

          {/* Input */}
          <form onSubmit={handleSubmit} className="flex gap-2 mt-3">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
              placeholder="Ask about water stress, conservation, policy, or any hydrological concern..."
              className="flex-1 min-h-[48px] max-h-[120px] resize-none text-sm"
              rows={1}
            />
            <div className="flex flex-col gap-2">
              <Button type="submit" disabled={mutation.isPending || !input.trim()} size="sm" className="h-full px-4">
                {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </form>
        </div>

        {/* Quick questions sidebar */}
        <div className="w-64 flex-shrink-0 space-y-3">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Quick Questions</div>
          <div className="space-y-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                disabled={mutation.isPending}
                className="w-full text-left text-xs px-3 py-2.5 rounded-lg border border-border bg-card/50 hover:bg-card hover:border-primary/30 hover:text-primary transition-all duration-150 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setMessages([])}
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" /> Clear Chat
          </Button>
        </div>
      </div>
    </div>
  );
}
