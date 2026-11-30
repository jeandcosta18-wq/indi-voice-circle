import { createFileRoute } from "@tanstack/react-router";
import { ActivityPlanner } from "@/components/indi/ActivityPlanner";

export const Route = createFileRoute("/_authenticated/activities")({
  head: () => ({
    meta: [
      { title: "Daily Activities — INDI YOU" },
      { name: "description", content: "Plan appointments, walks, water breaks and family events." },
      { property: "og:title", content: "Daily Activities — INDI YOU" },
      { property: "og:description", content: "Plan appointments, walks, water breaks and family events." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ActivityPlanner />,
});

