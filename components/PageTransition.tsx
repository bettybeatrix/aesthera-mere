"use client";

import { ViewTransition, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import MotionObserver from "@/components/MotionObserver";

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const admin = pathname.startsWith("/admin");

  return (
    <div
      className={
        admin
          ? "contents"
          : `public-route-shell flex min-h-screen flex-1 flex-col ${
              pathname === "/" ? "public-route-home" : "public-route-inner"
            }`
      }
    >
      {!admin && <MotionObserver />}
      <ViewTransition default={admin ? "admin-page" : "public-page"}>
        {children}
      </ViewTransition>
    </div>
  );
}
