
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/admin-auth";
import Product from "@/models/Product";
import HomepageShowcase from "@/models/HomepageShowcase";

export const runtime = "nodejs";

// GET /api/admin/showcase/products
export async function GET() {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    await connectDB();

    const [products, showcaseItems] = await Promise.all([
      Product.find({ status: "published" })
        .select("name slug brand category image")
        .sort({ name: 1 })
        .lean(),

      HomepageShowcase.find()
        .select("category image -_id")
        .sort({ category: 1 })
        .lean(),
    ]);

    return NextResponse.json({
      products,
      showcaseItems,
    });
  } catch (error) {
    console.error("Get showcase products error:", error);

    return NextResponse.json(
      { message: "Unable to fetch showcase products." },
      { status: 500 },
    );
  }
}
