import { Suspense } from "react";
import { BoardCanvas } from "@/components/boards/board-canvas";
import { Chat } from "@/components/chat/chat";

export default function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Board</h1>
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        {/* later: canEdit comes from useRoom() */}
        <BoardCanvas canEdit />
        <aside>
          <Suspense fallback={<p>Loading chat...</p>}>
            <RoomChat params={params} />
          </Suspense>
        </aside>
      </div>
    </section>
  );
}

async function RoomChat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Chat roomId={id} />;
}