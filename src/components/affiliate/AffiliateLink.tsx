"use client";

import type { AnchorHTMLAttributes } from "react";

type AffiliateLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
> & {
  href: string;
  productSlug?: string;
};

export default function AffiliateLink({
  href,
  productSlug,
  children,
  target = "_blank",
  rel = "sponsored nofollow noopener noreferrer",
  ...props
}: AffiliateLinkProps) {
  function trackClick() {
    const payload = JSON.stringify({
      path: window.location.pathname,
      productSlug: productSlug || "",
    });

    const blob = new Blob([payload], {
      type: "application/json",
    });

    const sent = navigator.sendBeacon(
      "/api/analytics/amazon-click",
      blob,
    );

    if (!sent) {
      void fetch("/api/analytics/amazon-click", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: payload,
        keepalive: true,
      }).catch(() => {
        // Affiliate navigation should not depend on analytics.
      });
    }
  }

  return (
    <a
      {...props}
      href={href}
      target={target}
      rel={rel}
      onClick={trackClick}
      onAuxClick={trackClick}
    >
      {children}
    </a>
  );
}