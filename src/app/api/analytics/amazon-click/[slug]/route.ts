import { NextRequest, NextResponse } from "next/server";


import Analytics from "@/models/Analytics";
import Product from "@/models/Product";
import connectDB from "@/lib/mongodb";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;

    await connectDB();

    const product = await Product.findOne({
      slug,
      status: "published",
      publishedAt: { $ne: null },
    }).select("slug amazonUrl");

    if (!product?.amazonUrl) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 },
      );
    }

    const amazonUrl = new URL(product.amazonUrl);

    const allowedHosts = [
      "amazon.in",
      "www.amazon.in",
      "amzn.to",
      "amzn.in",
      "link.amazon",
    ];

    if (
      amazonUrl.protocol !== "https:" ||
      !allowedHosts.includes(amazonUrl.hostname)
    ) {
      return NextResponse.json(
        { error: "Invalid Amazon URL" },
        { status: 400 },
      );
    }

    await Analytics.create({
      eventType: "amazon_click",
      path: `/products/${product.slug}`,
      productSlug: product.slug,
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