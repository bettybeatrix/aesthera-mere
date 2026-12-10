"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import MotionObserver from "@/components/MotionObserver";
import Navbar from "@/components/Navbar";

export default function PageTransition({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const pathname = usePathname();
  const admin = ["/admin", "/marketing", "/superadmin"].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const shellRef = useRef<HTMLDivElement>(null);
  const previousPathname = useRef(pathname);

  useLayoutEffect(() => {
    const changed = previousPathname.current !== pathname;
    previousPathname.current = pathname;
    if (!changed || admin || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const main = Array.from(shellRef.current?.querySelectorAll("main") ?? []).find(
      (element) => element.getClientRects().length > 0,
    );
    if (!main) return;
    main.classList.add("public-route-enter");
    const clear = (event: AnimationEvent) => {
      if (event.target === main) main.classList.remove("public-route-enter");
    };
    main.addEventListener("animationend", clear);
    const timeout = window.setTimeout(() => main.classList.remove("public-route-enter"), 350);
    return () => {
      window.clearTimeout(timeout);
      main.removeEventListener("animationend", clear);
      main.classList.remove("public-route-enter");
    };
  }, [pathname, admin]);

  return (
    <div
      ref={shellRef}
      className={
        admin
          ? "contents"
          : `public-route-shell flex min-h-screen flex-1 flex-col ${
              pathname === "/" ? "public-route-home" : "public-route-inner"
            }`
      }
    >
      {!admin && <MotionObserver />}
      {!admin && <Navbar />}
      {children}
      {!admin && footer}
    </div>
  );
}
