"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";

// Only checkout talks to the database from the browser.
const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
