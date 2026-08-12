"use client";

import { useState, useRef, useEffect } from "react";

type Msg = { role: "user" | "model"; text: string };

export default function ChatWidget({
  slug,
  businessName,
}: {
  slug: string;
  businessName: string;
}) {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "model", text: `Hi! I'm the AI assistant for ${businessName}. What can I help you with today?` },
  ]);
  const [input, setInput] = useState("");
  const [leadId, setLeadId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setSending(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, leadId, message: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      setLeadId(data.leadId);
      setStatus(data.status);
      setMessages((prev) => [...prev, { role: "model", text: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col h-[70vh] max-w-lg mx-auto border rounded-lg overflow-hidden">
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 bg-gray-50">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
              m.role === "user"
                ? "bg-black text-white self-end"
                : "bg-white border self-start"
            }`}
          >
            {m.text}
          </div>
        ))}
        {status === "booked" && (
          <div className="self-center text-xs text-green-700 bg-green-100 px-3 py-1 rounded-full">
            You're booked — the owner will confirm shortly.
          </div>
        )}
        {error && <div className="self-center text-xs text-red-600">{error}</div>}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex gap-2 border-t p-3 bg-white"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border rounded-md px-3 py-2 text-sm"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="bg-black text-white rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
