
import { NextRequest, NextResponse } from "next/server";

import { getCurrentAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

type UnsplashPhoto = {
  id: string;
  alt_description: string | null;
  urls: {
    regular: string;
    small: string;
  };
  links: {
    html: string;
    download_location: string;
  };
  user: {
    name: string;
    links: {
      html: string;
    };
  };
};

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("query") ?? "").trim();

    if (!query || query.length > 100) {
      return NextResponse.json(
        { message: "Enter a search term between 1 and 100 characters." },
        { status: 400 },
      );
    }

    const page = Math.max(
      1,
      Math.min(10, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1),
    );

    const params = new URLSearchParams({
      query,
      page: String(page),
      per_page: "12",
      orientation: "landscape",
    });

    const response = await fetch(
      `https://api.unsplash.com/search/photos?${params.toString()}`,
      {
        headers: {
          Authorization: `Client-ID ${accessKey}`,
          "Accept-Version": "v1",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      console.error("Unsplash API error:", response.status);

      return NextResponse.json(
        { message: "Unable to search Unsplash images." },
        { status: response.status === 429 ? 429 : 502 },
      );
    }

    const data = (await response.json()) as {
      total: number;
      results: UnsplashPhoto[];
    };

    const photos = data.results.map((photo) => ({
      id: photo.id,
      alt: photo.alt_description ?? "Unsplash photograph",
      imageUrl: photo.urls.regular,
      thumbnailUrl: photo.urls.small,
      photoUrl: photo.links.html,
      downloadLocation: photo.links.download_location,
      photographer: photo.user.name,
      photographerUrl: photo.user.links.html,
    }));

    return NextResponse.json({
      total: data.total,
      photos,
    });
  } catch (error) {
    console.error("Unsplash search error:", error);

    return NextResponse.json(
      { message: "Unable to search Unsplash images." },
      { status: 500 },
    );
  }
}
