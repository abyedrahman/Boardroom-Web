"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type ChatMessage = { id: string; name: string; time: string; body: string; edited?: boolean };

// Sample data until the faculty's API setup is ready
const me = "Rokon";
const older: ChatMessage[] = [{ id: "0", name: "Abrar", time: "7:30 PM", body: "Today we revise trees and graphs." }];
const sample: ChatMessage[] = [
  { id: "1", name: "Faiza", time: "7:42 PM", body: "I added the BFS example on the Graphs board." },
  { id: "2", name: "Rokon", time: "7:45 PM", body: "Where does 9 go in this tree?" },
  { id: "3", name: "Shams", time: "7:46 PM", body: "Left child of 10. Rokon drew it as the dashed node." },
];

export function Chat({ roomId }: { roomId: string }) {
  const [messages, setMessages] = useState(sample);
  const [hasOlder, setHasOlder] = useState(true);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  function send(body: string) {
    if (!body.trim()) return;
    if (editingId) {
      setMessages(messages.map((m) => (m.id === editingId ? { ...m, body: body.trim(), edited: true } : m)));
      setEditingId(null);
    } else {
      const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      setMessages([...messages, { id: crypto.randomUUID(), name: me, time, body: body.trim() }]);
    }
    setText("");
  }

  function remove(id: string) {
    if (!confirm("Delete this message? Are you sure?")) return;
    setMessages(messages.filter((m) => m.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setText("");
    }
  }

  return (
    <div className="flex h-[70dvh] flex-col overflow-hidden rounded-xl border bg-card" data-room={roomId}>
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center gap-3 text-center">
            <div className="rounded-2xl bg-accent p-4 text-primary">
              <MessageSquare className="size-6" />
            </div>
            <p className="text-xl font-bold">No messages yet</p>
            <p className="max-w-md text-sm text-muted-foreground">Say hello to your group. Messages here stay with the room.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {["👋 Hi everyone", "When do we meet?", "I shared a board"].map((s) => (
                <Button key={s} variant="outline" onClick={() => send(s)}>{s}</Button>
              ))}
            </div>
          </div>
        ) : (
          <ul className="space-y-2">
            {hasOlder && (
              <li className="text-center">
                <Button variant="secondary" size="sm" onClick={() => { setMessages([...older, ...messages]); setHasOlder(false); }}>
                  Load older messages
                </Button>
              </li>
            )}
            {messages.map((m) => {
              const mine = m.name === me;
              return (
                <li key={m.id} className={`flex gap-3 rounded-xl p-3 ${mine ? "flex-row-reverse bg-accent md:flex-row" : ""}`}>
                  <Avatar>
                    <AvatarFallback>{m.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-sm">
                      <b>{m.name}</b>{" "}
                      <span className="text-xs text-muted-foreground">{m.time}{m.edited && " · edited"}</span>
                    </p>
                    <p className="break-words whitespace-pre-wrap">{m.body}</p>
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
        )}
      </div>
      <form className="border-t p-3" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <div className="flex items-end gap-2">
          <Textarea aria-label="Message the room" placeholder="Message the room" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
          <Button type="submit" className="h-11 px-5">{editingId ? "Save" : "Send"}</Button>
        </div>
        <p className="mt-1 text-right text-xs text-muted-foreground">{text.length} / 1000</p>
      </form>
    </div>
  );
}