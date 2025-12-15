import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ideas/$ideaId/")({
  component: RouteComponent,
  loader: async ({ params }) => {
    const res = await fetch(`http://localhost:8000/ideas/${params.ideaId}`);
    if (!res.ok) {
      throw new Error("Failed to fetch data");
    }

    return res.json();
  },
});

function RouteComponent() {
  const idea = Route.useLoaderData();

  return <div>{idea.title}</div>;
}
