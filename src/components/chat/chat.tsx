"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Message } from "@/lib/types";

type ChatMessage = Message & { time: string };

// Sample data until the faculty's API setup is ready
const sample: ChatMessage[] = [
  { id: "1", sender_name: "Faiza", time: "7:42 PM", body: "I added the BFS example on the Graphs board.", is_edited: false },
  { id: "2", sender_name: "Shams", time: "7:46 PM", body: "Left child of 10. Rokon drew it as the dashed node.", is_edited: false },
  { id: "3", sender_name: "Rokon", time: "7:48 PM", body: "Nice. Let us do the delete cases next.", is_edited: true },
];
const me = "Rokon"; // later: from the logged in user
const quick = ["👋 Hi everyone", "When do we meet?", "I shared a board"];
const colors: Record<string, string> = {
  Faiza: "bg-emerald-100 text-emerald-800",
  Rokon: "bg-sky-100 text-sky-800",
  Shams: "bg-orange-100 text-orange-800",
};

export function Chat({ roomId }: { roomId: string }) {
  const [messages, setMessages] = useState(sample);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  function stopEdit() {
    setEditingId(null);
    setText("");
  }

  function add(body: string) {
    const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    setMessages((old) => [...old, { id: crypto.randomUUID(), sender_name: me, time, body, is_edited: false }]);
  }

  function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    if (editingId) {
      setMessages(messages.map((m) => (m.id === editingId ? { ...m, body, is_edited: true } : m)));
    } else {
      add(body);
    }
    stopEdit();
  }

  function remove(id: string) {
    if (!confirm("Delete this message? Are you sure?")) return;
    setMessages(messages.filter((m) => m.id !== id));
    if (editingId === id) stopEdit();
  }

  return (
    <div className="flex h-[36rem] flex-col overflow-hidden rounded-xl border bg-card" data-room={roomId}>
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center gap-3 text-center">
            <div className="rounded-2xl bg-accent p-4 text-primary">
              <MessageSquare className="size-7" />
            </div>
            <p className="text-xl font-bold">No messages yet</p>
            <p className="max-w-md text-sm text-muted-foreground">Say hello to your group. Messages here stay with the room.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {quick.map((q) => (
                <Button key={q} variant="outline" className="rounded-full" onClick={() => add(q)}>{q}</Button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="text-center">
              {/* later: loads the older page from the API */}
              <Button variant="secondary" size="sm" className="rounded-full">Load older messages</Button>
            </div>
            <div className="my-3 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              Today
              <span className="h-px flex-1 bg-border" />
            </div>
            <ul className="space-y-2">
              {messages.map((m) => {
                const mine = m.sender_name === me;
                return (
                  <li key={m.id} className={`flex gap-3 rounded-xl p-3 ${mine ? "bg-accent/50" : ""}`}>
                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${colors[m.sender_name] ?? "bg-muted"}`}>
                      {m.sender_name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        {m.sender_name}
                        <span className="ml-2 text-xs font-normal text-muted-foreground">{m.time}{m.is_edited && " · edited"}</span>
                      </p>
                      <p className="text-sm break-words whitespace-pre-wrap">{m.body}</p>
                      {mine && (
                        <div className="mt-1 flex gap-3 text-xs">
                          <button type="button" onClick={() => { setEditingId(m.id); setText(m.body); }}>Edit</button>
                          <button type="button" className="text-destructive" onClick={() => remove(m.id)}>Delete</button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
      <form className="border-t p-3" onSubmit={send}>
        <div className="flex items-start gap-2">
          <Textarea aria-label="Message the room" placeholder="Message the room" className="min-h-11 flex-1 resize-none" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
          {editingId && <Button type="button" variant="outline" className="h-11" onClick={stopEdit}>Cancel</Button>}
          <Button type="submit" className="h-11 px-5" disabled={!text.trim()}>{editingId ? "Save" : "Send"}</Button>
        </div>
        <p className="mt-1 text-right text-xs text-muted-foreground">{text.length} / 1000</p>
      </form>
    </div>
  );
}