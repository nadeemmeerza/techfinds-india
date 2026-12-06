
import { NextRequest, NextResponse } from "next/server";

import { getCurrentAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    const accessKey = process.env.UNSPLASH_ACCESS_KEY;

    if (!accessKey) {
      return NextResponse.json(
        { message: "Unsplash API key is not configured." },
        { status: 500 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 },
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      !("downloadLocation" in body) ||
      typeof body.downloadLocation !== "string"
    ) {
      return NextResponse.json(
        { message: "Invalid download location." },
        { status: 400 },
      );
    }

    const downloadUrl = new URL(body.downloadLocation);

    if (
      downloadUrl.protocol !== "https:" ||
      downloadUrl.hostname !== "api.unsplash.com" ||
      !downloadUrl.pathname.startsWith("/photos/")
    ) {
      return NextResponse.json(
        { message: "Invalid Unsplash download location." },
        { status: 400 },
      );
    }

    const response = await fetch(downloadUrl.toString(), {
      method: "GET",
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        "Accept-Version": "v1",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("Unsplash download tracking error:", response.status);

      return NextResponse.json(
        { message: "Unable to register Unsplash image selection." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      message: "Unsplash image selection registered.",
    });
  } catch (error) {
    console.error("Unsplash selection error:", error);

    return NextResponse.json(
      { message: "Unable to register image selection." },
      { status: 500 },
    );
  }
}
