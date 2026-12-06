import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { productSchema } from "@/lib/validations/product";

export const runtime = "nodejs";

// Escape special regex characters so search input is treated as plain text.
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/admin/products
// Supports search, status filtering and pagination.
export async function GET(request: NextRequest) {
  try {
    // 1. Verify admin access.
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    await connectDB();

    // 2. Read query parameters.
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
        { message: "Invalid product status." },
        { status: 400 },
      );
    }

    // 3. Build MongoDB filter.
    const filter: Record<string, unknown> = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { category: searchRegex },
        { slug: searchRegex },
        { asin: searchRegex },
      ];
    }

    // 4. Fetch products and total count in parallel.
    const [products, total] = await Promise.all([
      Product.find(filter)
        .select(
          "name slug brand category coverImage cardImage status featured asin amazonUrl updatedAt createdAt",
        )
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Product.countDocuments(filter),
    ]);

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get products error:", error);

    return NextResponse.json(
      { message: "Unable to fetch products." },
      { status: 500 },
    );
  }
}

// POST /api/admin/products
// Creates a new product.
export async function POST(request: NextRequest) {
  try {
    // 1. Verify admin access.
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    // 2. Parse request body safely.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 },
      );
    }

    // 3. Validate product data.
    const validation = productSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Please correct the product information.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    await connectDB();

    const productData = validation.data;

    // 4. Set publication date on the server.
    const product = await Product.create({
      ...productData,
      publishedAt: productData.status === "published" ? new Date() : null,
    });

    return NextResponse.json(
      {
        message: "Product created successfully.",
        product,
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    // MongoDB duplicate key error (usually duplicate slug).
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "A product with this slug already exists." },
        { status: 409 },
      );
    }

    console.error("Create product error:", error);

    return NextResponse.json(
      { message: "Unable to create product." },
      { status: 500 },
    );
  }
}
