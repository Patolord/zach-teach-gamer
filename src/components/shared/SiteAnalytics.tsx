"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/** A Checkout session ID opens the buyer's order page, so it is never sent. */
function removeSessionId(event: BeforeSendEvent): BeforeSendEvent {
  const url = new URL(event.url);
  if (!url.searchParams.has("session_id")) return event;
  url.searchParams.delete("session_id");
  return { ...event, url: url.toString() };
}

export default function SiteAnalytics() {
  return <Analytics beforeSend={removeSessionId} />;
}
