"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Message } from "@/lib/types";

// Sample data until the API helper is ready
const sample: Message[] = [
  { id: "1", sender_name: "Faiza", body: "Hi everyone", is_edited: false },
  { id: "2", sender_name: "Rokon", body: "Starting the tree diagram", is_edited: true },
];

export function Chat({ roomId }: { roomId: string }) {
  const [messages, setMessages] = useState(sample);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  function startEdit(message: Message) {
    setEditingId(message.id);
    setText(message.body);
  }

  function remove(id: string) {
    if (!confirm("Delete this message? Are you sure?")) return;
    setMessages(messages.filter((m) => m.id !== id)); // later: DELETE
    if (editingId === id) {
      setEditingId(null);
      setText("");
    }
  }

  return (
    <div className="flex h-96 flex-col gap-3 rounded-xl border bg-card p-4" data-room={roomId}>
      <ul className="flex-1 space-y-2 overflow-y-auto">
        {messages.length === 0 && <li className="text-muted-foreground">No messages yet</li>}
        {messages.map((m) => (
          <li key={m.id} className="break-words">
            <b>{m.sender_name}</b> {m.body}
            {m.is_edited && <span className="text-xs text-muted-foreground"> (edited)</span>}
            {m.sender_name === "You" && (
              <span className="ml-2 inline-flex gap-2 text-xs text-muted-foreground">
                <button type="button" onClick={() => startEdit(m)}>Edit</button>
                <button type="button" onClick={() => remove(m.id)}>Delete</button>
              </span>
            )}
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          if (editingId) {
            setMessages(messages.map((m) => (m.id === editingId ? { ...m, body: text.trim(), is_edited: true } : m))); // later: PATCH
            setEditingId(null);
          } else {
            setMessages([...messages, { id: crypto.randomUUID(), sender_name: "You", body: text.trim(), is_edited: false }]); // later: POST
          }
          setText("");
        }}
      >
        <Input aria-label="Message the room" placeholder="Message" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit">{editingId ? "Save" : "Send"}</Button>
      </form>
    </div>
  );
}