import { NextRequest, NextResponse } from "next/server";

import Analytics from "@/models/Analytics";
import connectDB from "@/lib/mongodb";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const path = body?.path;

    if (
      typeof path !== "string" ||
      !path.startsWith("/") ||
      path.startsWith("//") ||
      path.startsWith("/admin") ||
      path.startsWith("/api") ||
      path.length > 500
    ) {
      return NextResponse.json(
        { error: "Invalid page path" },
        { status: 400 },
      );
    }

    await connectDB();

    await Analytics.create({
      eventType: "page_view",
      path,
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Page-view tracking error:", error);

    return NextResponse.json(
      { error: "Unable to record page view" },
      { status: 500 },
    );
  }
}