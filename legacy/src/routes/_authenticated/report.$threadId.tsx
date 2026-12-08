import { createFileRoute } from "@tanstack/react-router";
import AccountChat from "@/components/AccountChat";

const title = "Saved Municipal Report — Utility Audit Pro";
const description = "Review, copy, download, or email a saved Utility Audit Pro municipal report.";

export const Route = createFileRoute("/_authenticated/report/$threadId")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AccountChat threadId={Route.useParams().threadId} readOnly />,
});