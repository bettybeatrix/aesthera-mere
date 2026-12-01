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

export default function MotionObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;

    // Scoped per effect run so React Strict Mode remounts re-scan cleanly.
    const observed = new WeakSet<HTMLElement>();
    const pendingAboveFold: HTMLElement[] = [];

    const applyDelay = (el: HTMLElement) => {
      const delayAttr = el.getAttribute("data-motion-delay");
      if (delayAttr && !el.style.getPropertyValue("--motion-delay")) {
        const ms = Number.parseInt(delayAttr, 10);
        if (!Number.isNaN(ms) && ms > 0) {
          el.style.setProperty("--motion-delay", `${ms}ms`);
        }
      }
    };

    const revealElement = (el: HTMLElement) => {
      applyDelay(el);
      el.removeAttribute("data-motion-pending");
      el.dataset.motionVisible = "true";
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
        if (el.dataset.motionVisible === "true" || observed.has(el)) continue;
        observed.add(el);
        applyDelay(el);
        const rect = el.getBoundingClientRect();

        // Already scrolled past above the viewport: keep immediately visible.
        if (rect.bottom <= 0) {
          revealElement(el);
          continue;
        }

        // Visible in the viewport right now:
        if (rect.top < viewportH * 0.94) {
          if (initialMount) {
            el.setAttribute("data-motion-pending", "true");
            pendingAboveFold.push(el);
          } else {
            // Streamed / filtered in later: reveal smoothly right away.
            el.setAttribute("data-motion-pending", "true");
            window.requestAnimationFrame(() => revealElement(el));
          }
          continue;
        }

        // Below the fold: hide and wait for user scroll via IntersectionObserver.
        el.setAttribute("data-motion-pending", "true");
        observer.observe(el);
      }
    };

    scanElements(true);

    let raf1 = 0;
    let raf2 = 0;
    if (pendingAboveFold.length > 0) {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          for (const el of pendingAboveFold) {
            revealElement(el);
          }
        });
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
      document.querySelectorAll<HTMLElement>("[data-motion-pending='true']").forEach((el) => {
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
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
      mutationObserver?.disconnect();
      // Never leave elements pending/hidden if the effect unmounts.
      document.querySelectorAll<HTMLElement>("[data-motion-pending='true']").forEach((el) => {
        el.removeAttribute("data-motion-pending");
      });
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
