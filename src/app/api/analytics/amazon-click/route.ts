import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Analytics from "@/models/Analytics";

export const runtime = "nodejs";

const ALLOWED_HOSTS = [
  "amazon.in",
  "www.amazon.in",
  "amzn.in",
  "amzn.to",
  "link.amazon",
];

export async function GET(request: NextRequest) {
  try {
    const urlParam = request.nextUrl.searchParams.get("url");

    if (!urlParam) {
      return NextResponse.json(
        { error: "Missing Amazon URL" },
        { status: 400 },
      );
    }

    let amazonUrl: URL;

    try {
      amazonUrl = new URL(urlParam);
    } catch {
      return NextResponse.json(
        { error: "Invalid Amazon URL" },
        { status: 400 },
      );
    }

    if (
      amazonUrl.protocol !== "https:" ||
      !ALLOWED_HOSTS.includes(amazonUrl.hostname)
    ) {
      return NextResponse.json(
        { error: "Invalid Amazon URL" },
        { status: 400 },
      );
    }

    // Get the referring public page.
    let path = "/unknown";

    const referer = request.headers.get("referer");

    if (referer) {
      try {
        const refererUrl = new URL(referer);

        if (refererUrl.origin === request.nextUrl.origin) {
          const refererPath = refererUrl.pathname;

          if (
            refererPath.startsWith("/") &&
            !refererPath.startsWith("/admin") &&
            !refererPath.startsWith("/api")
          ) {
            path = refererPath;
          }
        }
      } catch {
        // Keep the fallback path.
      }
    }

    await connectDB();

    await Analytics.create({
      eventType: "amazon_click",
      path,
    });

    return NextResponse.redirect(amazonUrl, 302);
  } catch (error) {
    console.error("Amazon click tracking error:", error);

    return NextResponse.json(
      { error: "Unable to process affiliate link" },
      { status: 500 },
    );
  }
}