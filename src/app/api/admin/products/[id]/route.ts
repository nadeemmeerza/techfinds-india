//src/app/api/admin/products/[id]/route.ts
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { productSchema } from "@/lib/validations/product";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// Validate MongoDB ObjectId before querying.
function isValidId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

// GET /api/admin/products/:id
export async function GET(_request: NextRequest, { params }: RouteContext) {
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
        { message: "Invalid product ID." },
        { status: 400 },
      );
    }

    await connectDB();

    const product = await Product.findById(id).lean();

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Get product error:", error);

    return NextResponse.json(
      { message: "Unable to fetch product." },
      { status: 500 },
    );
  }
}

// PATCH /api/admin/products/:id
export async function PATCH(request: NextRequest, { params }: RouteContext) {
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
        { message: "Invalid product ID." },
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

    const existingProduct = await Product.findById(id);

    if (!existingProduct) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 },
      );
    }

    const productData = validation.data;

    // Preserve the original publication date when a published
    // product is edited without changing its status.
    let publishedAt = existingProduct.publishedAt;

    if (productData.status === "published") {
      if (existingProduct.status !== "published") {
        publishedAt = new Date();
      }
    } else {
      publishedAt = null;
    }

    Object.assign(existingProduct, {
      ...productData,
      publishedAt,
    });

    await existingProduct.save();

    return NextResponse.json({
      message: "Product updated successfully.",
      product: existingProduct,
    });
  } catch (error: unknown) {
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

    console.error("Update product error:", error);

    return NextResponse.json(
      { message: "Unable to update product." },
      { status: 500 },
    );
  }
}

// DELETE /api/admin/products/:id
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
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
        { message: "Invalid product ID." },
        { status: 400 },
      );
    }

    await connectDB();

    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 },
      );
    }

    //instead of permanently deleting mark that archived for future use
    product.status = "archived";
    product.publishedAt = null;

    await product.save();

    return NextResponse.json({
      message: "Product archived successfully.",
    });

    
  } catch (error) {
    console.error("Delete product error:", error);

    return NextResponse.json(
      { message: "Unable to delete product." },
      { status: 500 },
    );
  }
}
