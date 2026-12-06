
import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/admin-auth";
import HomepageShowcase from "@/models/HomepageShowcase";

export const runtime = "nodejs";

// GET /api/admin/showcase
// Fetch all saved homepage showcase entries.
export async function GET() {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    await connectDB();

    const items = await HomepageShowcase.find()
      .select("category image -_id")
      .sort({ category: 1 })
      .lean();

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Get homepage showcase error:", error);

    return NextResponse.json(
      { message: "Unable to fetch homepage showcase." },
      { status: 500 }
    );
  }
}

// PUT /api/admin/showcase
// Replace the complete homepage showcase list.
export async function PUT(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    // Validate the request structure.
    if (
      typeof body !== "object" ||
      body === null ||
      !("items" in body) ||
      !Array.isArray(body.items)
    ) {
      return NextResponse.json(
        { message: "Expected an items array." },
        { status: 400 }
      );
    }

    // Validate each category and image.
    const items: { category: string; image: string }[] = [];

    for (const item of body.items) {
      if (
        typeof item !== "object" ||
        item === null ||
        !("category" in item) ||
        !("image" in item) ||
        typeof item.category !== "string" ||
        typeof item.image !== "string"
      ) {
        return NextResponse.json(
          { message: "Each item must contain category and image strings." },
          { status: 400 }
        );
      }

      const category = item.category.trim();
      const image = item.image.trim();

      if (!category || !image) {
        return NextResponse.json(
          { message: "Category and image cannot be empty." },
          { status: 400 }
        );
      }

      items.push({ category, image });
    }

    // Prevent duplicate categories.
    const categories = items.map((item) => item.category);
    const uniqueCategories = new Set(categories);

    if (uniqueCategories.size !== categories.length) {
      return NextResponse.json(
        { message: "Each category can only appear once." },
        { status: 400 }
      );
    }

    await connectDB();

    // Replace the complete existing showcase list.
    await HomepageShowcase.deleteMany({});

    if (items.length > 0) {
      await HomepageShowcase.insertMany(items);
    }

    return NextResponse.json({
      message: "Homepage showcase saved successfully.",
      items,
    });
  } catch (error) {
    console.error("Save homepage showcase error:", error);

    return NextResponse.json(
      { message: "Unable to save homepage showcase." },
      { status: 500 }
    );
  }
}
