import { createFileRoute } from "@tanstack/react-router";
import { ActivityPlanner } from "@/components/indi/ActivityPlanner";

export const Route = createFileRoute("/_authenticated/appointments")({
  head: () => ({ meta: [
    { title: "Doctor Appointments — INDI YOU" },
    { name: "description", content: "Save doctor appointments and view your upcoming visits on this device." },
    { property: "og:title", content: "Doctor Appointments — INDI YOU" },
    { property: "og:description", content: "Keep track of doctor visits. Contact the clinic to confirm bookings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <ActivityPlanner doctorOnly />,
});
