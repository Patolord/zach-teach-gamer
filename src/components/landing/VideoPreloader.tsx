"use client";

import { useEffect } from "react";
import { landingVideoUrl } from "@/lib/landing-video";

/** Prefetches the landing video (preload doesn't support as="video"). */
export default function VideoPreloader() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.as = "fetch";
    link.href = landingVideoUrl;
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);

  return null;
}
