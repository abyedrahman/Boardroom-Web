"use client";

import { useState } from "react";
import { ElementView } from "@/components/boards/element-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BoardElement } from "@/lib/types";

const tools = ["move", "pen", "rect", "ellipse", "line", "arrow", "text", "note", "erase"] as const;
const color = "#2563eb";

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
  const [tool, setTool] = useState<(typeof tools)[number]>("pen");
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
    <div className="space-y-3">
      <svg
        viewBox="0 0 1600 900"
        className="aspect-video w-full touch-none rounded-xl border bg-card"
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
      {canEdit && (
        <div className="flex flex-wrap gap-2 pl-14">
          {tools.map((name) => (
            <Button key={name} className="capitalize" variant={tool === name ? "default" : "outline"} onClick={() => setTool(name)}>
              {name}
            </Button>
          ))}
          <Button variant="outline" onClick={() => setElements([])}>Clear all</Button>
          {(tool === "text" || tool === "note") && (
            <Input aria-label="Text to place" className="w-64" placeholder="Type, then click the board" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
          )}
        </div>
      )}
    </div>
  );
}