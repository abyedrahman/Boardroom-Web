"use client";

import { useState } from "react";
import { Circle, Eraser, MousePointer2, MoveUpRight, Pencil, Slash, Square, StickyNote, Trash2, Type } from "lucide-react";
import { ElementView } from "@/components/boards/element-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BoardElement } from "@/lib/types";

const tools = [
  ["move", MousePointer2],
  ["pen", Pencil],
  ["rect", Square],
  ["ellipse", Circle],
  ["line", Slash],
  ["arrow", MoveUpRight],
  ["text", Type],
  ["note", StickyNote],
  ["erase", Eraser],
] as const;
const colors = ["#111827", "#ec4899", "#2563eb", "#16a34a"];

// Returns a copy of the element, shifted by dx and dy
function shift(element: BoardElement, dx: number, dy: number): BoardElement {
  if (element.type === "stroke") {
    const points = element.data.points.map((value, i) => value + (i % 2 === 0 ? dx : dy));
    return { ...element, data: { ...element.data, points } };
  }
  return { ...element, data: { ...element.data, x: element.data.x + dx, y: element.data.y + dy } } as BoardElement;
}

export function BoardCanvas({ canEdit }: { canEdit: boolean }) {
  const [elements, setElements] = useState<BoardElement[]>([]);
  const [tool, setTool] = useState<(typeof tools)[number][0]>("pen");
  const [color, setColor] = useState(colors[0]);
  const [zoom, setZoom] = useState(100);
  const [text, setText] = useState("");
  const [start, setStart] = useState<number[] | null>(null);
  const [draft, setDraft] = useState<BoardElement | null>(null);
  const [points, setPoints] = useState<number[]>([]);
  const [moving, setMoving] = useState<{ element: BoardElement; from: number[] } | null>(null);

  // Every screen uses the same 1600 x 900 board
  function position(e: React.PointerEvent<SVGElement>) {
    const board = e.currentTarget.ownerSVGElement ?? e.currentTarget;
    const box = board.getBoundingClientRect();
    const scale = 1600 / box.width;
    return [Math.round((e.clientX - box.left) * scale), Math.round((e.clientY - box.top) * scale)];
  }

  function add(element: BoardElement) {
    setElements((old) => [...old, element]); // later: save with POST
  }

  function remove(id: string) {
    setElements((old) => old.filter((element) => element.id !== id)); // later: DELETE
  }

  // Builds a shape from where the drag started to where the pointer is now
  function makeShape(shape: "rect" | "ellipse" | "line" | "arrow", from: number[], to: number[]): BoardElement {
    let [x, y] = from;
    let width = to[0] - x;
    let height = to[1] - y;
    if (shape === "rect" || shape === "ellipse") {
      x = Math.min(x, to[0]);
      y = Math.min(y, to[1]);
      width = Math.abs(width);
      height = Math.abs(height);
    }
    return { id: crypto.randomUUID(), type: "shape", data: { shape, x, y, width, height, color } };
  }

  return (
    <div className="min-w-0 space-y-3">
      <div className="relative">
        <div className="max-h-[75dvh] overflow-auto rounded-xl border bg-white md:min-h-[31rem] md:pl-16">
          <svg
            viewBox="0 0 1600 900"
            style={{ width: `${zoom}%` }}
            className="aspect-video touch-none bg-[radial-gradient(#d1d5db_1px,transparent_1px)] bg-size-[20px_20px] text-slate-900"
            onPointerDown={(e) => {
              if (!canEdit || tool === "erase" || tool === "move") return;
              const [x, y] = position(e);
              if (tool === "note") {
                add({ id: crypto.randomUUID(), type: "sticky_note", data: { text: text.trim() || "New note", x, y, color: "#ffcc00" } });
                return;
              }
              if (tool === "text") {
                if (text.trim()) add({ id: crypto.randomUUID(), type: "text", data: { text: text.trim(), x, y, font_size: 32 } });
                return;
              }
              e.currentTarget.setPointerCapture(e.pointerId);
              if (tool === "pen") setPoints([x, y]);
              else setStart([x, y]);
            }}
            onPointerMove={(e) => {
              if (moving) {
                const [x, y] = position(e);
                const moved = shift(moving.element, x - moving.from[0], y - moving.from[1]);
                setElements((old) => old.map((item) => (item.id === moved.id ? moved : item)));
              }
              if (start && (tool === "rect" || tool === "ellipse" || tool === "line" || tool === "arrow")) {
                setDraft(makeShape(tool, start, position(e)));
              }
              if (points.length === 0 || points.length >= 4000) return; // API limit
              const next = position(e);
              setPoints((old) => [...old, ...next]);
            }}
            onPointerUp={() => {
              if (points.length >= 4) {
                add({ id: crypto.randomUUID(), type: "stroke", data: { points, color, width: 4 } });
              }
              setPoints([]);
              if (draft) add(draft);
              setDraft(null);
              setStart(null);
              setMoving(null); // later: save the new place with PATCH
            }}
          >
            {elements.map((element) => (
              <g
                key={element.id}
                className={tool === "move" ? "cursor-move" : tool === "erase" ? "cursor-pointer" : undefined}
                pointerEvents={tool === "move" && element.type === "shape" ? "all" : undefined}
                onPointerDown={(e) => {
                  if (!canEdit) return;
                  if (tool === "erase") remove(element.id);
                  if (tool === "move") {
                    e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                    setMoving({ element, from: position(e) });
                  }
                }}
              >
                <ElementView element={element} />
                {/* a wide invisible line, so a thin drawing is easy to click */}
                {element.type === "stroke" && (
                  <polyline points={element.data.points.join(" ")} fill="none" stroke="transparent" strokeWidth={24} />
                )}
              </g>
            ))}
            <polyline points={points.join(" ")} fill="none" stroke={color} strokeWidth={4} />
            {draft && <ElementView element={draft} />}
          </svg>
        </div>
        {canEdit && (
          <div className="mt-2 flex flex-wrap gap-1 rounded-xl border bg-card p-1 shadow-sm md:absolute md:top-1/2 md:left-2 md:mt-0 md:w-12 md:-translate-y-1/2 md:flex-col md:items-center">
            {tools.map(([name, Icon]) => (
              <Button key={name} size="icon" title={name} aria-label={name} aria-pressed={tool === name} variant={tool === name ? "secondary" : "ghost"} onClick={() => setTool(name)}>
                <Icon className="size-4" />
              </Button>
            ))}
            <Button size="icon" variant="ghost" title="Clear board" aria-label="Clear board" onClick={() => confirm("Clear the whole board? Are you sure?") && setElements([])}>
              <Trash2 className="size-4" />
            </Button>
            {colors.map((c) => (
              <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={color === c} style={{ background: c }} className={`m-1 size-5 rounded-full ${color === c ? "ring-2 ring-primary ring-offset-2" : ""}`} onClick={() => setColor(c)} />
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {canEdit && (tool === "text" || tool === "note") ? (
          <Input aria-label="Text to place" className="w-64" placeholder="Type, then click the board" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2 rounded-xl border bg-card p-1 text-sm">
          <Button size="icon" variant="ghost" aria-label="Zoom out" onClick={() => setZoom(Math.max(100, zoom - 25))}>−</Button>
          {zoom}%
          <Button size="icon" variant="ghost" aria-label="Zoom in" onClick={() => setZoom(Math.min(200, zoom + 25))}>+</Button>
        </div>
      </div>
    </div>
  );
}