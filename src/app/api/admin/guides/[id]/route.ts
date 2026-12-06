//src/app/api/admin/guides/[id]/route.ts
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Guide from "@/models/Guide";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { guideSchema } from "@/lib/validations/guide";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function isValidId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

// GET /api/admin/guides/:id
export async function GET(
  _request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        { message: "Invalid guide ID." },
        { status: 400 },
      );
    }

    await connectDB();

    const guide = await Guide.findById(id).lean();

    if (!guide) {
      return NextResponse.json(
        { message: "Guide not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ guide });
  } catch (error) {
    console.error("Get guide error:", error);

    return NextResponse.json(
      { message: "Unable to fetch guide." },
      { status: 500 },
    );
  }
}

// PATCH /api/admin/guides/:id
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        { message: "Invalid guide ID." },
        { status: 400 },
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

    const existingGuide = await Guide.findById(id);

    if (!existingGuide) {
      return NextResponse.json(
        { message: "Guide not found." },
        { status: 404 },
      );
    }

    const guideData = validation.data;

    // Preserve the original publication date when editing
    // an already-published guide.
    let publishedAt = existingGuide.publishedAt;

    if (guideData.status === "published") {
      if (existingGuide.status !== "published") {
        publishedAt = new Date();
      }
    } else {
      publishedAt = null;
    }

    Object.assign(existingGuide, {
      ...guideData,
      publishedAt,
    });

    await existingGuide.save();

    return NextResponse.json({
      message: "Guide updated successfully.",
      guide: existingGuide,
    });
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

    console.error("Update guide error:", error);

    return NextResponse.json(
      { message: "Unable to update guide." },
      { status: 500 },
    );
  }
}

// DELETE /api/admin/guides/:id
// Archive instead of permanently deleting.
export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        { message: "Invalid guide ID." },
        { status: 400 },
      );
    }

    await connectDB();

    const guide = await Guide.findById(id);

    if (!guide) {
      return NextResponse.json(
        { message: "Guide not found." },
        { status: 404 },
      );
    }

    guide.status = "archived";
    guide.publishedAt = null;

    await guide.save();

    return NextResponse.json({
      message: "Guide archived successfully.",
    });
  } catch (error) {
    console.error("Archive guide error:", error);

    return NextResponse.json(
      { message: "Unable to archive guide." },
      { status: 500 },
    );
  }
}
