import { Suspense } from "react";
import { Chat } from "@/components/chat/chat";
import { Card } from "@/components/ui/card";

// Sample members until the faculty's API setup is ready
const members = [
  { name: "Abrar", role: "Owner", online: true },
  { name: "Faiza", role: "Editor", online: true },
  { name: "Rokon (you)", role: "Editor", online: true },
  { name: "Shams", role: "Viewer", online: false },
];

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="space-y-6 p-4 md:p-8">
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_16rem]">
        <Suspense fallback={<p>Loading chat...</p>}>
          <RoomChat params={params} />
        </Suspense>
        <Card className="gap-3 p-4">
          <h2 className="text-base font-semibold">Members · {members.filter((m) => m.online).length} online</h2>
          <ul className="space-y-3 text-sm">
            {members.map((m) => (
              <li key={m.name} className="flex items-center gap-2">
                <span className={`size-2 rounded-full ${m.online ? "bg-emerald-600" : "bg-border"}`} />
                {m.name}
                <span className="ml-auto text-xs text-muted-foreground">{m.role}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}

async function RoomChat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Chat roomId={id} />;
}