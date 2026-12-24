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
}

/** Intro sequence: play the video, float two lines over it, fade to /home. */
export function useLandingAnimation() {
  const t = useTranslations("landing");
  const router = useRouter();
  const headerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Set until the intro ends, so a second click can't stack another overlay.
  const introRunning = useRef(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(true);

  // Load the video immediately so it is ready when the visitor clicks.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.src = landingVideoUrl;
    video.load();
    return whenSettled(video, () => setIsVideoLoading(false));
  }, []);

  const goHome = useCallback(() => {
    // The home page looks for this flag and fades our black overlay out.
    sessionStorage.setItem("transitionOverlay", "true");
    startTransition(() => router.push("/home"));
  }, [router]);

  const startVideo = useCallback(
    (video: HTMLVideoElement) => {
      const { duration } = video;
      if (!duration) {
        introRunning.current = false;
        setIsStarting(false);
        return;
      }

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
          run: () =>
            showFloatingText(
              t("videoText1"),
              "z-index:1000;filter:blur(2px)",
              duration,
            ),
        },
        {
          at: 0.45,
          run: () =>
            showFloatingText(t("videoText2"), "z-index:1001", duration),
        },
        {
          at: 0.8,
          run: () =>
            gsap.to(
              appendFixedElement("inset:0;background:#000;z-index:99999"),
              { opacity: 1, duration: duration * 0.1, ease: "power2.in" },
            ),
        },
      ];
      const handleTimeUpdate = () => {
        while (cues.length && video.currentTime / duration >= cues[0].at) {
          cues.shift()?.run();
        }
      };
      const handleEnded = () => {
        video.removeEventListener("timeupdate", handleTimeUpdate);
        try {
          localStorage.setItem("hasWatchedIntro", "true");
        } catch {}
        goHome();
      };
      video.addEventListener("timeupdate", handleTimeUpdate);
      video.addEventListener("ended", handleEnded, { once: true });

      video.currentTime = 0;
      video
        .play()
        .catch((err) => {
          console.warn("Video play failed:", err);
          setTimeout(goHome, 2000);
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
    whenSettled(video, () => startVideo(video));
    // Retry if the first load never got going.
    if (video.readyState === 0) video.load();
  }, [startVideo]);

  return {
    videoRef,
    headerRef,
    playAnimation,
    isLoading: isStarting || isVideoLoading,
  };
}
