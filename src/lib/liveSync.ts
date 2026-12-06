"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export type LiveSyncTopic =
  | "events"
  | "transactions"
  | "payment-methods"
  | "all";

const CHANNEL_NAME = "ltc-realtime-sync";

export function notifyLiveSync(topic: LiveSyncTopic = "all") {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }
  try {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage({ topic, ts: Date.now() });
    channel.close();
  } catch {
    // Ignore environments where BroadcastChannel is restricted
  }
}

interface UseLiveRefreshOptions {
  onRefresh: () => void;
  topics?: LiveSyncTopic[];
  intervalMs?: number;
  pauseWhenDialogOpen?: boolean;
}

/**
 * Visibility-aware real-time refresh hook:
 * 1. Instant cross-tab sync via BroadcastChannel
 * 2. Instant re-sync when tab regains focus or visibility
 * 3. Lightweight interval polling only when tab is visible & online
 */
export function useLiveRefresh({
  onRefresh,
  topics = ["all"],
  intervalMs = 6000,
  pauseWhenDialogOpen = true,
}: UseLiveRefreshOptions) {
  const onRefreshRef = useRef(onRefresh);

  useEffect(() => {
    onRefreshRef.current = onRefresh;
  }, [onRefresh]);

  const topicsKey = topics.join(",");

  useEffect(() => {
    const parsedTopics = topicsKey.split(",").filter(Boolean) as LiveSyncTopic[];
    const allowedTopics = new Set<LiveSyncTopic>(["all", ...parsedTopics]);
    let lastTrigger = 0;

    const trigger = (force = false) => {
      if (typeof document === "undefined") return;
      if (document.visibilityState !== "visible") return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;

      if (pauseWhenDialogOpen && !force) {
        const hasOpenDialog = Boolean(
          document.querySelector('[role="dialog"], [role="alertdialog"]'),
        );
        if (hasOpenDialog) return;
      }

      const now = Date.now();
      if (!force && now - lastTrigger < 1200) return;
      lastTrigger = now;
      onRefreshRef.current();
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        trigger(true);
      }
    };

    const handleFocus = () => trigger(true);
    const handleOnline = () => trigger(true);

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("online", handleOnline);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel(CHANNEL_NAME);
        channel.onmessage = (
          event: MessageEvent<{ topic?: LiveSyncTopic }>,
        ) => {
          const msgTopic = event.data?.topic ?? "all";
          if (msgTopic === "all" || allowedTopics.has(msgTopic)) {
            trigger(true);
          }
        };
      } catch {
        channel = null;
      }
    }

    const timerId = window.setInterval(() => {
      trigger(false);
    }, intervalMs);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("online", handleOnline);
      window.clearInterval(timerId);
      channel?.close();
    };
  }, [topicsKey, intervalMs, pauseWhenDialogOpen]);
}

export function useRouterLiveRefresh(
  topics: LiveSyncTopic[] = ["all"],
  intervalMs = 6000,
) {
  const router = useRouter();
  useLiveRefresh({
    onRefresh: () => router.refresh(),
    topics,
    intervalMs,
    pauseWhenDialogOpen: true,
  });
}
