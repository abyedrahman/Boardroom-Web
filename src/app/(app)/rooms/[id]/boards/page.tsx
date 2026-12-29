import { Suspense } from "react";
import { BoardList } from "@/components/boards/board-list";

export default function BoardsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="space-y-6 p-4 md:p-8">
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