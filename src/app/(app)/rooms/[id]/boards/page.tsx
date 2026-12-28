import { Suspense } from "react";
import { BoardList } from "@/components/boards/board-list";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { Board } from "@/lib/types";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ search?: string; page?: string }>;
};

export default function BoardsPage(props: Props) {
  return (
    <section className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Boards</h1>
      <Suspense fallback={<p>Loading boards...</p>}>
        <RoomBoards {...props} />
      </Suspense>
    </section>
  );
}

async function RoomBoards({ params, searchParams }: Props) {
  const { id } = await params;
  const { search = "", page = "1" } = await searchParams;
  const query = new URLSearchParams({ page, limit: "9" });
  if (search) query.set("search", search);
  const { data, meta } = await api<Board[]>(`/rooms/${id}/boards?${query}`);
  const path = `/rooms/${id}/boards`;

  return (
    <>
      <form className="flex gap-2" action={path}>
        <Input aria-label="Search boards" name="search" placeholder="Search boards" defaultValue={search} />
        <Button type="submit" variant="outline">Search</Button>
      </form>
      <BoardList roomId={id} boards={data} />
      {meta && <Pagination meta={meta} path={path} query={{ search }} />}
    </>
  );
}