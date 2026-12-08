import { createFileRoute } from "@tanstack/react-router";
import AccountDashboard from "@/components/AccountDashboard";

const title = "Account Dashboard — Utility Audit Pro";
const description = "Review key municipal account figures, monthly comparisons, and recent Utility Audit Pro reports.";

export const Route = createFileRoute("/_authenticated/account/$accountId")({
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
  component: () => <AccountDashboard accountId={Route.useParams().accountId} />,
});