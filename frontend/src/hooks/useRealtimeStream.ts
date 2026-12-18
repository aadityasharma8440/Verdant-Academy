"use client";

import { useEffect, useRef } from "react";

interface UseRealtimeStreamOptions {
  courseId?: string;
  enabled?: boolean;
  onNotification?: (data: Record<string, unknown>) => void;
  onDiscussionUpdate?: (data: Record<string, unknown>) => void;
}

export function useRealtimeStream({
  courseId,
  enabled = true,
  onNotification,
  onDiscussionUpdate,
}: UseRealtimeStreamOptions) {
  const notifCbRef = useRef(onNotification);
  const discussionCbRef = useRef(onDiscussionUpdate);

  useEffect(() => {
    notifCbRef.current = onNotification;
  }, [onNotification]);

  useEffect(() => {
    discussionCbRef.current = onDiscussionUpdate;
  }, [onDiscussionUpdate]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined" || typeof EventSource === "undefined") {
      return;
    }

    const query = courseId ? `?courseId=${encodeURIComponent(courseId)}` : "";
    const es = new EventSource(`/api/v1/realtime/stream${query}`, {
      withCredentials: true,
    });

    const handleNotification = (event: MessageEvent) => {
      try {
        const parsed = JSON.parse(event.data);
        notifCbRef.current?.(parsed);
      } catch {
        // Ignore malformed payloads
      }
    };

    const handleDiscussion = (event: MessageEvent) => {
      try {
        const parsed = JSON.parse(event.data);
        discussionCbRef.current?.(parsed);
      } catch {
        // Ignore malformed payloads
      }
    };

    es.addEventListener("notification", handleNotification as EventListener);
    es.addEventListener("discussion:update", handleDiscussion as EventListener);

    return () => {
      es.removeEventListener("notification", handleNotification as EventListener);
      es.removeEventListener("discussion:update", handleDiscussion as EventListener);
      es.close();
    };
  }, [courseId, enabled]);
}
