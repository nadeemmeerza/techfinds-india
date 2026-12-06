import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Guide from "@/models/Guide";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { guideSchema } from "@/lib/validations/guide";

export const runtime = "nodejs";

// Escape special regex characters in search input.
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/admin/guides
// Supports search, status filtering and pagination.
export async function GET(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);

    const search = (searchParams.get("search") ?? "").trim();
    const status = searchParams.get("status") ?? "";

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(searchParams.get("limit") ?? "10", 10) || 10),
    );

    if (search.length > 100) {
      return NextResponse.json(
        { message: "Search text is too long." },
        { status: 400 },
      );
    }

    if (status && !["draft", "published", "archived"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid guide status." },
        { status: 400 },
      );
    }

    const filter: Record<string, unknown> = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
        { slug: searchRegex },
      ];
    }

    const [guides, total] = await Promise.all([
      Guide.find(filter)
        .select(
          "title slug description category readTime coverImage cardImage status featured icon publishedAt updatedAt createdAt",
        )
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Guide.countDocuments(filter),
    ]);

    return NextResponse.json({
      guides,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get guides error:", error);

    return NextResponse.json(
      { message: "Unable to fetch guides." },
      { status: 500 },
    );
  }
}

// POST /api/admin/guides
// Creates a new guide.
export async function POST(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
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

    const validation = guideSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Please correct the guide information.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    await connectDB();

    const guideData = validation.data;

    const guide = await Guide.create({
      ...guideData,
      publishedAt: guideData.status === "published" ? new Date() : null,
    });

    return NextResponse.json(
      {
        message: "Guide created successfully.",
        guide,
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "A guide with this slug already exists." },
        { status: 409 },
      );
    }

    console.error("Create guide error:", error);

    return NextResponse.json(
      { message: "Unable to create guide." },
      { status: 500 },
    );
  }
}
