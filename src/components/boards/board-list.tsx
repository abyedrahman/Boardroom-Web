"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Board } from "@/lib/types";

type BoardCard = Board & { elements: number; edited: string };

// Sample data until the faculty's API setup is ready
const sample: BoardCard[] = [
  { id: "1", title: "Trees", elements: 14, edited: "Edited by Rokon, 10 min ago" },
  { id: "2", title: "Graphs", elements: 9, edited: "Edited by Faiza, yesterday" },
  { id: "3", title: "Past finals", elements: 22, edited: "Edited by Abrar, 3 days ago" },
  { id: "4", title: "Sorting cheat sheet", elements: 6, edited: "Edited by Shams, last week" },
];
const notes = ["fill-amber-200", "fill-blue-200", "fill-pink-200", "fill-green-200"];
const canEdit = true; // later: from the room role

export function BoardList({ path }: { path: string }) {
  const [boards, setBoards] = useState(sample);
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<BoardCard | null>(null);

  function create(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBoards([...boards, { id: crypto.randomUUID(), title: title.trim(), elements: 0, edited: "Edited just now" }]);
    setTitle("");
  }

  function rename(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title.trim()) return;
    setBoards(boards.map((b) => (b.id === editing.id ? { ...editing, title: editing.title.trim() } : b)));
    setEditing(null);
  }

  function remove(board: BoardCard) {
    if (confirm(`Delete "${board.title}"? Are you sure?`)) setBoards(boards.filter((b) => b.id !== board.id));
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold">
          Boards <span className="text-muted-foreground">{boards.length}</span>
        </h2>
        <p className="text-sm text-muted-foreground">You are an editor in this room</p>
      </div>

      {canEdit && (
        <form className="rounded-xl border border-dashed bg-card p-4" onSubmit={create}>
          <label htmlFor="board-title" className="text-sm font-medium">New board name</label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Input id="board-title" className="h-11" placeholder="For example: Heaps and priority queues" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} />
            <Button type="submit" className="h-11 px-5">Create board</Button>
          </div>
        </form>
      )}

      {boards.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <LayoutGrid className="size-8 text-muted-foreground" />
          <p className="font-semibold">No boards yet</p>
          <p className="text-sm text-muted-foreground">Create a board to start drawing together.</p>
          <Button onClick={() => document.getElementById("board-title")?.focus()}>Create a board</Button>
        </div>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {boards.map((board, i) => (
          <li key={board.id}>
            <Card className="h-full gap-0 py-0">
              <Link href={`${path}/${board.id}`} aria-label={`Open ${board.title}`} className="border-b bg-muted">
                <svg viewBox="0 0 260 125" className="w-full" aria-hidden="true">
                  <circle cx="75" cy="48" r="17" className="fill-none stroke-muted-foreground" strokeWidth="2" />
                  <rect x="150" y="23" width="62" height="48" rx="3" className={notes[i % notes.length]} />
                  <path d="M27 96 C70 62 120 103 175 72" className="fill-none stroke-muted-foreground" strokeWidth="2" />
                </svg>
              </Link>
              <div className="space-y-2 p-4">
                {editing?.id === board.id ? (
                  <form className="flex flex-wrap gap-2" onSubmit={rename}>
                    <Input aria-label="New title" autoFocus maxLength={100} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                    <Button type="submit">Save</Button>
                    <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                  </form>
                ) : (
                  <>
                    <h3 className="text-base font-semibold break-words">{board.title}</h3>
                    <p className="text-sm text-muted-foreground">{board.elements} elements · {board.edited}</p>
                    {canEdit && (
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setEditing(board)}>Rename</Button>
                        <Button variant="destructive" size="sm" onClick={() => remove(board)}>Delete</Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}