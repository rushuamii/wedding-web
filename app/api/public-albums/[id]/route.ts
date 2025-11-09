import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import PublicAlbum from "@/lib/db/models/public-album";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    
    // Await params (Next.js 15 requirement)
    const { id } = await context.params;
    
    console.log("Fetching album with ID:", id);
    
    const album = await PublicAlbum.findById(id);
    
    if (!album) {
      console.log("Album not found in database");
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }
    
    console.log("Album found:", album);
    
    return NextResponse.json({ album }, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching album:", error);
    return NextResponse.json(
      { error: "Failed to fetch album", message: error.message },
      { status: 500 }
    );
  }
}
