"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  "[data-motion]",
  "[data-scroll-reveal]",
  ".public-route-inner main article",
  ".public-route-inner main figure",
  ".public-route-inner main h2",
  ".doctor-expertise-chip",
].join(", ");

const MAGNETIC_SELECTOR = "[data-magnetic], .luxury-button";

function createRevealAnimation(el: HTMLElement) {
  const kind = el.dataset.motion ?? (el.matches(".doctor-expertise-chip") ? "chip" : "card");
  const presets: Record<string, { transform: string; duration: number; easing: string }> = {
    title: { transform: "translate3d(0, 22px, 0)", duration: 950, easing: "cubic-bezier(0.16, 0.84, 0.28, 1)" },
    text: { transform: "translate3d(0, 16px, 0)", duration: 750, easing: "cubic-bezier(0.19, 0.9, 0.24, 1)" },
    rule: { transform: "scaleX(0)", duration: 800, easing: "cubic-bezier(0.19, 0.9, 0.24, 1)" },
    image: { transform: "translate3d(0, 20px, 0) scale(0.985)", duration: 950, easing: "cubic-bezier(0.16, 0.84, 0.28, 1)" },
    chip: { transform: "translate3d(0, 12px, 0) scale(0.96)", duration: 600, easing: "cubic-bezier(0.19, 0.9, 0.24, 1)" },
    card: { transform: "translate3d(0, 24px, 0)", duration: 820, easing: "cubic-bezier(0.16, 0.84, 0.28, 1)" },
  };
  const preset = presets[kind] ?? presets.card;
  const delay = Number.parseInt(el.dataset.motionDelay ?? "0", 10);
  const endTransform = getComputedStyle(el).transform;
  const animation = el.animate(
    [
      { opacity: 0, transform: `${preset.transform} ${endTransform === "none" ? "" : endTransform}`.trim() },
      { opacity: 1, transform: endTransform },
    ],
    {
      duration: preset.duration,
      delay: Number.isFinite(delay) ? Math.max(0, delay) : 0,
      easing: preset.easing,
      fill: "both",
    },
  );
  animation.pause();
  return animation;
}

export default function MotionObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;

    // Animations do not change React-owned attributes or inline styles while
    // streamed parts of the page may still be hydrating.
    const observed = new WeakSet<HTMLElement>();
    const animations = new Map<HTMLElement, Animation>();
    const pending = new Set<HTMLElement>();
    const pendingAboveFold: HTMLElement[] = [];
    const frames = new Set<number>();

    const scheduleFrame = (callback: () => void) => {
      const frame = window.requestAnimationFrame(() => {
        frames.delete(frame);
        callback();
      });
      frames.add(frame);
    };

    const revealElement = (el: HTMLElement) => {
      pending.delete(el);
      const animation = animations.get(el);
      if (animation?.playState === "paused") animation.play();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealElement(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -4% 0px",
      }
    );

    const scanElements = (initialMount: boolean) => {
      const viewportH = window.innerHeight || 900;
      const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));

      for (const el of elements) {
        if (observed.has(el)) continue;
        observed.add(el);
        const rect = el.getBoundingClientRect();

        // Already scrolled past above the viewport: keep immediately visible.
        if (rect.bottom <= 0 || typeof el.animate !== "function") continue;

        const animation = createRevealAnimation(el);
        animations.set(el, animation);
        pending.add(el);
        animation.onfinish = () => {
          animation.cancel();
          animations.delete(el);
        };

        // Visible in the viewport right now:
        if (rect.top < viewportH * 0.94) {
          if (initialMount) {
            pendingAboveFold.push(el);
          } else {
            // Streamed / filtered in later: reveal smoothly right away.
            scheduleFrame(() => revealElement(el));
          }
          continue;
        }

        // Below the fold: hide and wait for user scroll via IntersectionObserver.
        observer.observe(el);
      }
    };

    scanElements(true);

    if (pendingAboveFold.length > 0) {
      scheduleFrame(() => {
        scheduleFrame(() => pendingAboveFold.forEach(revealElement));
      });
    }

    // Re-scan when Suspense streams or client filters insert new elements.
    const mainEl = document.querySelector("main");
    let mutationObserver: MutationObserver | null = null;
    if (mainEl) {
      mutationObserver = new MutationObserver(() => {
        scanElements(false);
      });
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }

    // Passive rAF scroll check guarantees pending elements reveal as soon as they enter view.
    let scrollFrame = 0;
    const checkPendingOnScroll = () => {
      scrollFrame = 0;
      const viewportH = window.innerHeight || 900;
      pending.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < viewportH * 0.95) {
          revealElement(el);
          observer.unobserve(el);
        }
      });
    };

    const onScroll = () => {
      if (!scrollFrame) {
        scrollFrame = window.requestAnimationFrame(checkPendingOnScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      frames.forEach((frame) => window.cancelAnimationFrame(frame));
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
      mutationObserver?.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, [pathname]);

  // Subtle magnetic cursor pull on fine-pointer desktop devices (sandez.ph style).
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (reduceMotion.matches || !finePointer.matches) return;

    const cleanups: Array<() => void> = [];
    const targets = Array.from(document.querySelectorAll<HTMLElement>(MAGNETIC_SELECTOR));

    for (const el of targets) {
      let frame = 0;
      let targetX = 0;
      let targetY = 0;

      const apply = () => {
        frame = 0;
        el.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0)`;
      };

      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        targetX = Math.max(-5, Math.min(5, nx * 10));
        targetY = Math.max(-5, Math.min(3.5, ny * 8 - 1));
        el.classList.remove("is-magnetic-resting");
        el.classList.add("is-magnetic-active");
        if (!frame) frame = window.requestAnimationFrame(apply);
      };

      const onLeave = () => {
        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
        el.classList.remove("is-magnetic-active");
        el.classList.add("is-magnetic-resting");
        el.style.transform = "";
      };

      el.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("pointerleave", onLeave);

      cleanups.push(() => {
        if (frame) window.cancelAnimationFrame(frame);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        el.classList.remove("is-magnetic-active", "is-magnetic-resting");
        el.style.transform = "";
      });
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, [pathname]);

  return null;
}
