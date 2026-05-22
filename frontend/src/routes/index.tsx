import { createFileRoute } from "@tanstack/react-router";
import { MobileDiscover } from "@/components/MobileDiscover";
import { WebDiscover } from "@/components/web/WebDiscover";
import { ResponsiveLayout } from "@/components/web/layout";

export const Route = createFileRoute("/")({
  component: Discover,
});

function Discover() {
  return <ResponsiveLayout web={<WebDiscover />} mobile={<MobileDiscover />} />;
}
