import { Suspense } from "react";
import { BoardList } from "@/components/boards/board-list";

export default function BoardsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Boards</h1>
      <Suspense fallback={<p>Loading boards...</p>}>
        <RoomBoards params={params} />
      </Suspense>
    </section>
  );
}

async function RoomBoards({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BoardList path={`/rooms/${id}/boards`} />;
}