import { createFileRoute } from "@tanstack/react-router";
import AccountChat from "@/components/AccountChat";

const title = "Utility Assistant — Utility Audit Pro";
const description = "Discuss a saved municipal account with the Utility Audit Pro assistant.";

export const Route = createFileRoute("/_authenticated/chat/$threadId")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: () => <AccountChat threadId={Route.useParams().threadId} />,
});