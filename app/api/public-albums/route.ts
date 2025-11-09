import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db/mongodb";
import PublicAlbum from "@/lib/db/models/public-album";

export async function GET() {
  try {
    await connectDB();
    const albums = await PublicAlbum.find({ isPublic: true }).sort({ createdAt: -1 });
    return NextResponse.json({ albums });
  } catch (error) {
    console.error("Error fetching albums:", error);
    return NextResponse.json({ albums: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { title, description } = body;
    
    const album = await PublicAlbum.create({
      title,
      description,
      isPublic: true,
      photos: [],
    });
    
    return NextResponse.json({ id: album._id.toString(), album });
  } catch (error) {
    console.error("Error creating album:", error);
    return NextResponse.json({ error: "Failed to create album" }, { status: 500 });
  }
}
