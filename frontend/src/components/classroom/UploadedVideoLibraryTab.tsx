"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Film, Loader2, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  listUploadedVideos,
  type UploadedVideoItem,
} from "@/lib/services/classroom.service";

interface UploadedVideoLibraryTabProps {
  currentLessonId?: string;
  attachingId: string | null;
  onSelectVideo: (video: UploadedVideoItem) => void | Promise<void>;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "Unknown size";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(1)} MB`;
}

function formatDurationSeconds(seconds: number): string {
  if (!seconds || seconds <= 0) return "Duration unavailable";
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}m ${secs}s`;
}

export function UploadedVideoLibraryTab({
  currentLessonId,
  attachingId,
  onSelectVideo,
}: UploadedVideoLibraryTabProps) {
  const [videos, setVideos] = useState<UploadedVideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadVideos = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError(null);
    try {
      const items = await listUploadedVideos();
      setVideos(items);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load uploaded video library."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listUploadedVideos()
      .then((items) => {
        if (active) setVideos(items);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load uploaded video library."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F9FAF9] py-8 text-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#6B8F71]" />
        <p className="mt-2 text-xs text-[#6B7280]">
          Loading your uploaded video library...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
        <div className="flex items-center gap-2 font-medium">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void loadVideos()}
          className="mt-3"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-[#F9FAF9] p-6 text-center">
        <Film className="mx-auto h-7 w-7 text-[#6B8F71]" />
        <p className="mt-2 text-sm font-medium text-[#1F2937]">
          No uploaded videos found
        </p>
        <p className="mt-1 text-xs text-[#6B7280]">
          Upload an MP4/WebM/MOV file in the Upload / URL tab to build your library.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#6B7280]">
          {videos.length} uploaded {videos.length === 1 ? "video" : "videos"}
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void loadVideos()}
        >
          <RefreshCw className="h-3 w-3" />
          Refresh
        </Button>
      </div>

      <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
        {videos.map((video) => {
          const isAttachedElsewhere =
            Boolean(video.lesson) && video.lesson?._id !== currentLessonId;
          const isAttachedHere =
            Boolean(video.lesson) && video.lesson?._id === currentLessonId;
          const isAttaching = attachingId === video._id;
          const displayLabel =
            video.originalFilename || video.publicId || "Uploaded Video";

          return (
            <div
              key={video._id}
              className="space-y-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAF9] p-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#1F2937]">
                    {displayLabel}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6B7280]">
                    {(video.format || "mp4").toUpperCase()} ·{" "}
                    {formatBytes(video.bytes)} ·{" "}
                    {formatDurationSeconds(video.duration)} ·{" "}
                    {new Date(video.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>

                {isAttachedHere ? (
                  <Badge variant="success" className="text-[10px]">
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    Attached to this lesson
                  </Badge>
                ) : isAttachedElsewhere ? (
                  <Badge variant="secondary" className="text-[10px]">
                    Attached: {video.lesson?.title}
                    {video.course?.title ? ` (${video.course.title})` : ""}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px]">
                    Available
                  </Badge>
                )}
              </div>

              {video.secureUrl && (
                <video
                  controls
                  preload="metadata"
                  src={video.secureUrl}
                  className="max-h-40 w-full rounded-lg border border-[#E5E7EB] bg-black"
                />
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-[10px] text-[#6B7280]">
                  {video.publicId}
                </span>
                <Button
                  type="button"
                  size="sm"
                  disabled={
                    isAttachedElsewhere || isAttachedHere || Boolean(attachingId)
                  }
                  onClick={() => void onSelectVideo(video)}
                  className="shrink-0 bg-[#6B8F71] text-white hover:bg-[#4B6B50]"
                >
                  {isAttaching ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Attaching...
                    </>
                  ) : isAttachedHere ? (
                    "Selected"
                  ) : isAttachedElsewhere ? (
                    "In Use"
                  ) : (
                    "Select Video"
                  )}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
