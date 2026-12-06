"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function PageViewTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef("");

  useEffect(() => {
    if (!pathname) return;

    // Exclude admin and API routes.
    if (pathname.startsWith("/admin") || pathname.startsWith("/api")) {
      return;
    }

    // Avoid duplicate tracking on the same path.
    if (lastTrackedPath.current === pathname) return;

    lastTrackedPath.current = pathname;

    fetch("/api/analytics/page-view", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch((error) => {
      console.error("Page-view tracking failed:", error);
    });
  }, [pathname]);

  return null;
}