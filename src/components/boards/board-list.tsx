"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/api-client";
import type { Board } from "@/lib/types";

export function BoardList({ roomId, boards }: { roomId: string; boards: Board[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<Board | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const base = `/rooms/${roomId}/boards`;

  // Sends one change to the API, then loads the server list again
  async function save(path: string, method: string, body?: object) {
    setBusy(true);
    setError("");
    try {
      await apiClient(path, { method, body: body && JSON.stringify(body) });
      router.refresh();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    if (await save(base, "POST", { title: title.trim() })) setTitle("");
  }

  async function rename(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title.trim()) return;
    if (await save(`${base}/${editing.id}`, "PATCH", { title: editing.title.trim() })) setEditing(null);
  }

  async function remove(board: Board) {
    if (!confirm(`Delete "${board.title}"? Are you sure?`)) return;
    await save(`${base}/${board.id}`, "DELETE");
  }

  return (
    <div className="space-y-4">
      <form className="flex gap-2" onSubmit={create}>
        <Input aria-label="Board title" placeholder="Board title" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} />
        <Button type="submit" disabled={busy || !title.trim()}>New board</Button>
      </form>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {boards.length === 0 && <p>No boards yet</p>}
      <ul className="grid gap-4 md:grid-cols-3">
        {boards.map((board) => (
          <li key={board.id}>
            <Card>
              <CardHeader>
                <CardTitle className="break-words">
                  <Link href={`${base}/${board.id}`}>{board.title}</Link>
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