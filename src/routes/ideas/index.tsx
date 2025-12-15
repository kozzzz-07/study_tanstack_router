import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ideas/")({
  head: () => ({
    meta: [{ title: "IdeaHub - Browse Ideas" }],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/ideas/2"!</div>;
}
