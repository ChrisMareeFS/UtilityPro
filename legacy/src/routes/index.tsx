import { createFileRoute } from "@tanstack/react-router";
import FullTitleDashboard from "@/components/full-title/FullTitleDashboard";

const title = "Utility Audit Pro — Full Title Municipal Bill Audits";
const description =
  "Audit your South African municipal bill for water, sanitation, electricity and property rates, and uncover overcharges and savings.";

export const Route = createFileRoute("/")({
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
  component: FullTitleDashboard,
});
