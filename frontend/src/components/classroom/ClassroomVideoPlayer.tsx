"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, Film } from "lucide-react";
import type { ClassroomVideoProvider } from "@/types";

interface ClassroomVideoPlayerProps {
  videoUrl: string;
  videoProvider?: ClassroomVideoProvider;
  thumbnail?: string;
  title: string;
  initialTimeSeconds?: number;
  seekRequest?: { seconds: number; nonce: number } | null;
  onTimeUpdate?: (seconds: number) => void;
  onEnded?: () => void;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    let videoId: string | null = null;
    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.replace(/^\//, "").split("/")[0] || null;
    } else if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.replace("/embed/", "").split("/")[0] || null;
      } else {
        videoId = parsed.searchParams.get("v");
      }
    }
    return videoId
      ? `https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&rel=0&modestbranding=1`
      : null;
  } catch {
    return null;
  }
}

function getVimeoEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes("vimeo.com")) return null;
    if (parsed.hostname.includes("player.vimeo.com")) return url;
    const segments = parsed.pathname.split("/").filter(Boolean);
    const id = segments[segments.length - 1];
    return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
  } catch {
    return null;
  }
}

export function ClassroomVideoPlayer({
  videoUrl,
  videoProvider,
  thumbnail,
  title,
  initialTimeSeconds = 0,
  seekRequest,
  onTimeUpdate,
  onEnded,
}: ClassroomVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const appliedInitialRef = useRef<string>("");

  useEffect(() => {
    appliedInitialRef.current = "";
  }, [videoUrl]);

  useEffect(() => {
    if (!seekRequest || !videoRef.current) return;
    const video = videoRef.current;
    video.currentTime = Math.max(0, seekRequest.seconds);
    video.play().catch(() => undefined);
  }, [seekRequest]);

  if (!videoUrl) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F9FAF9] text-center">
        <Film className="mb-2 h-10 w-10 text-[#6B8F71]" />
        <p className="text-sm font-medium text-[#1F2937]">No video source attached</p>
        <p className="mt-1 text-xs text-[#6B7280]">
          The instructor has not added a video URL for this class yet.
        </p>
      </div>
    );
  }

  const ytEmbed =
    videoProvider === "youtube" || videoUrl.includes("youtu")
      ? getYouTubeEmbedUrl(videoUrl)
      : null;

  if (ytEmbed) {
    return (
      <div className="space-y-1.5">
        <div
          className="relative w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-black"
          style={{ paddingTop: "56.25%" }}
        >
          <iframe
            key={ytEmbed}
            src={ytEmbed}
            title={title}
            width="100%"
            height="100%"
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <div className="flex justify-end">
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B7280] hover:text-[#1F2937]"
          >
            <ExternalLink className="h-3 w-3 text-[#6B8F71]" />
            Open video in new tab
          </a>
        </div>
      </div>
    );
  }

  const vimeoEmbed =
    videoProvider === "vimeo" || videoUrl.includes("vimeo.com")
      ? getVimeoEmbedUrl(videoUrl)
      : null;

  if (vimeoEmbed) {
    return (
      <div className="space-y-1.5">
        <div
          className="relative w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-black"
          style={{ paddingTop: "56.25%" }}
        >
          <iframe
            key={vimeoEmbed}
            src={vimeoEmbed}
            title={title}
            width="100%"
            height="100%"
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
            allow="autoplay; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-black"
      style={{ paddingTop: "56.25%" }}
    >
      <video
        ref={videoRef}
        key={videoUrl}
        src={videoUrl}
        poster={thumbnail || undefined}
        controls
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => {
          if (
            initialTimeSeconds > 0 &&
            appliedInitialRef.current !== videoUrl
          ) {
            appliedInitialRef.current = videoUrl;
            const el = e.currentTarget;
            if (initialTimeSeconds < el.duration) {
              el.currentTime = initialTimeSeconds;
            }
          }
        }}
        onTimeUpdate={(e) => {
          onTimeUpdate?.(Math.floor(e.currentTarget.currentTime));
        }}
        onEnded={() => {
          onEnded?.();
        }}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
        className="object-contain"
      >
        Your browser does not support HTML5 video playback.
      </video>
    </div>
  );
}
