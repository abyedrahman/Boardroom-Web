import { Suspense } from "react";
import { Chat } from "@/components/chat/chat";

const members = [
  { name: "Abrar", role: "Owner" },
  { name: "Faiza", role: "Editor" },
  { name: "Rokon (you)", role: "Editor" },
  { name: "Shams", role: "Viewer" },
];

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="space-y-6 p-4 md:p-8">
      <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
        <Suspense fallback={<p>Loading chat...</p>}>
          <RoomChat params={params} />
        </Suspense>
        <aside className="hidden self-start rounded-xl border bg-card p-4 lg:block">
          <h2 className="text-base font-semibold">Members</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {members.map((m) => (
              <li key={m.name} className="flex justify-between">
                {m.name}
                <span className="text-muted-foreground">{m.role}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}

async function RoomChat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Chat roomId={id} />;
}