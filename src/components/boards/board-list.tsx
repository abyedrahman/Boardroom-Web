"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Board } from "@/lib/types";

// Sample data until the API helper is ready
const sample: Board[] = [
  { id: "1", title: "Trees" },
  { id: "2", title: "Graphs" },
  { id: "3", title: "Sorting" },
];

export function BoardList({ path }: { path: string }) {
  const [boards, setBoards] = useState(sample);
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<Board | null>(null);

  function create(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBoards([...boards, { id: crypto.randomUUID(), title: title.trim() }]); // later: POST
    setTitle("");
  }

  function rename(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title.trim()) return;
    setBoards(boards.map((b) => (b.id === editing.id ? { ...editing, title: editing.title.trim() } : b))); // later: PATCH
    setEditing(null);
  }

  function remove(board: Board) {
    if (!confirm(`Delete "${board.title}"? Are you sure?`)) return;
    setBoards(boards.filter((b) => b.id !== board.id)); // later: DELETE
  }

  return (
    <div className="space-y-4">
      <form className="flex gap-2" onSubmit={create}>
        <Input aria-label="Board title" placeholder="Board title" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} />
        <Button type="submit" disabled={!title.trim()}>New board</Button>
      </form>
      {boards.length === 0 && <p>No boards yet</p>}
      <ul className="grid gap-4 md:grid-cols-3">
        {boards.map((board) => (
          <li key={board.id}>
            <Card>
              <CardHeader>
                <CardTitle className="break-words">
                  <Link href={`${path}/${board.id}`}>{board.title}</Link>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {editing?.id === board.id ? (
                  <form className="flex gap-2" onSubmit={rename}>
                    <Input aria-label="New title" autoFocus maxLength={100} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                    <Button type="submit">Save</Button>
                    <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                  </form>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setEditing(board)}>Rename</Button>
                    <Button variant="outline" onClick={() => remove(board)}>Delete</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}