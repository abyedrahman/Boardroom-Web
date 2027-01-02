import { Suspense } from "react";
import Link from "next/link";
import { BoardCanvas } from "@/components/boards/board-canvas";
import { Chat } from "@/components/chat/chat";
import { buttonVariants } from "@/components/ui/button";

type Props = { params: Promise<{ id: string; boardId: string }> };

// Sample data until the faculty's API setup is ready
const boards = [
  { id: "1", title: "Trees" },
  { id: "2", title: "Graphs" },
  { id: "3", title: "Past finals" },
];

export default function BoardPage({ params }: Props) {
  return (
    <section className="space-y-6 p-4 md:p-8">
      <Suspense fallback={<p>Loading board...</p>}>
        <Board params={params} />
      </Suspense>
    </section>
  );
}

async function Board({ params }: Props) {
  const { id, boardId } = await params;
  const path = `/rooms/${id}/boards`;

  return (
    <>
      <nav aria-label="Boards" className="flex flex-wrap items-center gap-2">
        <Link href={path} className={buttonVariants({ variant: "outline" })}>‹ All boards</Link>
        {boards.map((b) => (
          <Link key={b.id} href={`${path}/${b.id}`} className={buttonVariants({ variant: b.id === boardId ? "secondary" : "ghost" })}>
            {b.title}
          </Link>
        ))}
      </nav>
      <div className="grid gap-4 xl:grid-cols-[1fr_18rem]">
        {/* later: canEdit comes from the room role */}
        <BoardCanvas key={boardId} canEdit />
        <aside>
          <Chat roomId={id} />
        </aside>
      </div>
    </>
  );
}