"use client";

import { useState } from "react";
import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

type AssistantResponse = {
  success: boolean;
  data: {
    reply: string;
    interactionId: string | null;
  };
};

const SUGGESTIONS = [
  "How do I pre-order a harvest batch?",
  "How is an operator verified to publish batches?",
  "When is batch stock reduced after payment?",
];

export function AssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || loading) return;

    setError(null);
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setLoading(true);

    const askOnce = async (timeoutMs: number) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      try {
        return await apiFetch<AssistantResponse>("/api/assistant", {
          method: "POST",
          signal: controller.signal,
          body: JSON.stringify({
            message: question,
            ...(interactionId
              ? { previousInteractionId: interactionId }
              : {}),
          }),
        });
      } finally {
        clearTimeout(timeout);
      }
    };

    try {
      let res: AssistantResponse;
      try {
        res = await askOnce(25_000);
      } catch (err) {
        // First attempt may hit a cold-starting server; retry once warm.
        const message = err instanceof Error ? err.message : "";
        if (message.includes("not configured")) throw err;
        res = await askOnce(60_000);
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: res.data.reply },
      ]);
      setInteractionId(res.data.interactionId);
    } catch (err) {
      setError(
        err instanceof Error && err.name === "AbortError"
          ? "The assistant took too long to reply. Please try again in a moment."
          : err instanceof Error
            ? err.message
            : "The assistant is unavailable right now. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-border bg-white">
      <div className="flex min-h-64 flex-col gap-3 p-5">
        {messages.length === 0 ? (
          <p className="text-sm leading-6 text-muted-foreground">
            No messages yet. Ask a question below, or pick a suggestion.
          </p>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={
                message.role === "user"
                  ? "ml-auto max-w-[85%] bg-primary px-4 py-3 text-sm leading-6 text-white"
                  : "mr-auto max-w-[85%] border border-border bg-background px-4 py-3 text-sm leading-6 text-foreground"
              }
            >
              <p className="whitespace-pre-wrap">{message.text}</p>
            </div>
          ))
        )}

        {loading ? (
          <p className="text-sm text-muted-foreground">
            Thinking… (first reply after the server sleeps can take up to a
            minute)
          </p>
        ) : null}
        {error ? (
          <p className="border border-border bg-background px-4 py-3 text-sm leading-6 text-destructive">
            {error}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border px-5 py-4">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => void ask(suggestion)}
            disabled={loading}
            className="border border-border bg-background px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-white disabled:opacity-60"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <form
        className="flex gap-2 border-t border-border p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(input);
        }}
      >
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about harvests, batches, orders or payments…"
          maxLength={2000}
          aria-label="Ask the KrishiHaat assistant"
        />
        <Button type="submit" disabled={loading || !input.trim()} size="sm">
          <Send className="size-4" />
          Ask
        </Button>
      </form>
    </div>
  );
}
