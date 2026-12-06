"use client";

import { LiveSyncTopic, useRouterLiveRefresh } from "@/lib/liveSync";

export default function LiveSync({
  topics = ["all"],
  intervalMs = 6000,
}: {
  topics?: LiveSyncTopic[];
  intervalMs?: number;
}) {
  useRouterLiveRefresh(topics, intervalMs);
  return null;
}
