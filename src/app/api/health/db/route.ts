
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Establish a connection to MongoDB.
    await connectDB();

    // Return a successful health-check response.
    return NextResponse.json(
      {
        success: true,
        message: "MongoDB connection successful",
        database: "connected",
      },
      { status: 200 }
    );
  } catch (error) {
    // Log the actual error on the server for debugging.
    console.error("MongoDB health check failed:", error);

    // Don't expose internal database details to the client.
    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
        database: "disconnected",
      },
      { status: 503 }
    );
  }
}
