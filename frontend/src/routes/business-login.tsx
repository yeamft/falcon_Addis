import { createFileRoute, Navigate } from "@tanstack/react-router";

/** Businesses now use the shared sign-in page; this keeps old links working. */
export const Route = createFileRoute("/business-login")({
  component: () => <Navigate to="/login" replace />,
});
