"use client";

import gsap from "gsap";
import { useTranslations } from "next-intl";
import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "@/i18n/navigation";
import { landingVideoUrl } from "@/lib/landing-video";

/** How long the video may make no progress before we go straight to /home. */
const VIDEO_WAIT_MS = 4000;

/** Calls `callback` once the video can play or has failed to load. */
function whenSettled(video: HTMLVideoElement, callback: () => void) {
  if (video.readyState >= 2 && video.duration) {
    callback();
    return () => {};
  }
  const controller = new AbortController();
  const settle = () => {
    controller.abort();
    callback();
  };
  video.addEventListener("canplay", settle, { signal: controller.signal });
  video.addEventListener("error", settle, { signal: controller.signal });
  return () => controller.abort();
}

function appendFixedElement(css: string, text = "") {
  const el = document.createElement("div");
  el.textContent = text;
  el.style.cssText = `position:fixed;opacity:0;pointer-events:none;${css}`;
  document.body.appendChild(el);
  return el;
}

/** Fades a line of text in, holds it, then floats it away and removes it. */
function showFloatingText(text: string, css: string, videoDuration: number) {
  const el = appendFixedElement(
    `top:50%;left:50%;transform:translate(-50%,-50%) scale(0.9);color:var(--color-lighter);font-size:clamp(2rem,5vw,4rem);font-weight:bold;text-align:center;text-shadow:0 0 20px rgba(255,255,255,0.5);white-space:nowrap;${css}`,
    text,
  );
  gsap
    .timeline({ onComplete: () => el.remove() })
    .to(el, {
      opacity: 1,
      y: -20,
      scale: 0.9,
      duration: videoDuration * 0.03,
      ease: "power2.out",
    })
    .to(
      el,
      {
        opacity: 0,
        y: -40,
        scale: 0.85,
        duration: videoDuration * 0.03,
        ease: "power2.in",
      },
      videoDuration * 0.07,
    );
  return el;
}

/** Intro sequence: play the video, float two lines over it, fade to /home. */
export function useLandingAnimation() {
  const t = useTranslations("landing");
  const router = useRouter();
  const headerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Set until the intro ends, so a second click can't stack another overlay.
  const introRunning = useRef(false);
  const goingHome = useRef(false);
  const introAbort = useRef<AbortController | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  // Load the video immediately so it is ready when the visitor clicks.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.src = landingVideoUrl;
    video.load();
  }, []);

  // Leaving mid-intro (language switch, Back) must not strand the black overlay.
  useEffect(() => () => introAbort.current?.abort(), []);

  const goHome = useCallback(() => {
    // The home page finds our black overlay and fades it out.
    goingHome.current = true;
    startTransition(() => router.push("/home"));
  }, [router]);

  const startVideo = useCallback(
    (video: HTMLVideoElement, signal: AbortSignal) => {
      const { duration } = video;
      if (!duration) {
        // The video can't play: skip the intro rather than trap the visitor.
        goHome();
        return;
      }

      const texts: HTMLElement[] = [];
      let overlay: HTMLElement | undefined;
      signal.addEventListener("abort", () => {
        gsap.killTweensOf([video, headerRef.current]);
        for (const el of texts) el.remove();
        if (!goingHome.current) overlay?.remove();
      });

      // The header fades out, so its controls must stop taking clicks.
      if (headerRef.current) headerRef.current.inert = true;
      gsap.set(video, { opacity: 1 });
      gsap.to(headerRef.current, {
        opacity: 0,
        duration: duration * 0.15,
        ease: "power2.out",
      });

      // Each cue runs once, when playback passes its share of the video.
      const cues = [
        {
          at: 0.35,
          run: () => {
            texts.push(
              showFloatingText(
                t("videoText1"),
                "z-index:1000;filter:blur(2px)",
                duration,
              ),
            );
          },
        },
        {
          at: 0.45,
          run: () => {
            texts.push(
              showFloatingText(t("videoText2"), "z-index:1001", duration),
            );
          },
        },
        {
          at: 0.8,
          run: () => {
            overlay = appendFixedElement(
              "inset:0;background:#000;z-index:99999",
            );
            overlay.dataset.introOverlay = "";
            gsap.to(overlay, {
              opacity: 1,
              duration: duration * 0.1,
              ease: "power2.in",
            });
          },
        },
      ];
      const handleTimeUpdate = () => {
        while (cues.length && video.currentTime / duration >= cues[0].at) {
          cues.shift()?.run();
        }
      };
      const handleEnded = () => {
        try {
          localStorage.setItem("hasWatchedIntro", "true");
        } catch {}
        goHome();
      };
      video.addEventListener("timeupdate", handleTimeUpdate, { signal });
      video.addEventListener("ended", handleEnded, { once: true, signal });

      video.currentTime = 0;
      video
        .play()
        .catch((err) => {
          if (signal.aborted) return;
          console.warn("Video play failed:", err);
          goHome();
        })
        .finally(() => setIsStarting(false));
    },
    [t, goHome],
  );

  const playAnimation = useCallback(() => {
    const video = videoRef.current;
    if (!video || introRunning.current) return;
    introRunning.current = true;
    setIsStarting(true);

    const controller = new AbortController();
    const { signal } = controller;
    introAbort.current = controller;

    // Runs until the video ends, so a stall at any point can't trap the visitor.
    let stopWaiting = () => {};
    let watchdog: ReturnType<typeof setTimeout>;
    const armWatchdog = () => {
      clearTimeout(watchdog);
      watchdog = setTimeout(() => {
        // Browsers may pause the video in a background tab; that is no stall.
        if (document.hidden) {
          armWatchdog();
          return;
        }
        stopWaiting();
        goHome();
      }, VIDEO_WAIT_MS);
    };
    armWatchdog();
    video.addEventListener("timeupdate", armWatchdog, { signal });
    signal.addEventListener("abort", () => {
      stopWaiting();
      clearTimeout(watchdog);
    });
    // Runs its callback right away when the video is already loaded.
    stopWaiting = whenSettled(video, () => startVideo(video, signal));
    // Retry if the first load never got going.
    if (video.readyState === 0) video.load();
  }, [startVideo, goHome]);

  return {
    videoRef,
    headerRef,
    playAnimation,
    isLoading: isStarting,
  };
}
