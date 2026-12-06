
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { getCurrentAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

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

    const products = await Product.find({
      status: "published",
    })
      .select("category")
      .populate("category", "name slug status")
      .lean();

    const categoryMap = new Map();

    for (const product of products) {
      const category = product.category;

      if (
        category &&
        typeof category === "object" &&
        "name" in category
      ) {
        categoryMap.set(String(category._id), {
          _id: String(category._id),
          name: category.name,
          slug: category.slug,
          status: category.status,
        });
      }
    }

    const categories = Array.from(categoryMap.values()).sort(
      (a, b) => a.name.localeCompare(b.name)
    );

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Get product categories error:", error);

    return NextResponse.json(
      { message: "Unable to fetch product categories." },
      { status: 500 }
    );
  }
}
