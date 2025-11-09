import connectDB from '@/lib/db/mongodb';
import Photo from '@/lib/db/models/photo';
import Album from '@/lib/db/models/album';
import PublicAlbum from '@/lib/db/models/public-album';
import { verifyToken } from '@/lib/auth/jwt';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const albumId = formData.get('albumId') as string;
    const caption = formData.get('caption') as string;
    const folder = formData.get('folder') as string || 'other';
    const location = formData.get('location') as string || '';
    const mediaType = formData.get('mediaType') as string || 'image';
    const youtubeUrl = formData.get('youtubeUrl') as string;

    const token = request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return Response.json({ error: 'Invalid token' }, { status: 401 });
    }

    if (!albumId) {
      return Response.json(
        { error: 'Missing albumId' },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if it's a regular album or public album
    let album = await Album.findById(albumId);
    let isPublicAlbum = false;
    
    if (!album) {
      album = await PublicAlbum.findById(albumId);
      isPublicAlbum = true;
    }

    if (!album) {
      return Response.json(
        { error: 'Album not found' },
        { status: 404 }
      );
    }

    let imageUrl = '';

    // Handle YouTube video
    if (mediaType === 'youtube-video' && youtubeUrl) {
      imageUrl = youtubeUrl;
    }
    // Handle image file
    else if (file) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64 = buffer.toString('base64');
      imageUrl = `data:${file.type};base64,${base64}`;
    } else {
      return Response.json(
        { error: 'Missing file or YouTube URL' },
        { status: 400 }
      );
    }

    // Create photo record
    const photo = new Photo({
      albumId: albumId,
      userId: payload.userId,
      fileName: file?.name || 'youtube-video',
      fileSize: file?.size || 0,
      mediaType: mediaType,
      imageUrl: imageUrl,
      thumbnailUrl: imageUrl,
      caption: caption || '',
      folder: folder,
      location: location,
      uploadedDate: new Date(),
    });

    await photo.save();

    // Update the appropriate album model
    if (isPublicAlbum) {
      // Add photo URL to PublicAlbum's photos array
      await PublicAlbum.findByIdAndUpdate(albumId, {
        $push: { photos: imageUrl },
        $inc: { photosCount: 1 }
      });
    } else {
      // Update regular Album
      await Album.findByIdAndUpdate(albumId, {
        $inc: { photosCount: 1 }
      });
    }

    console.log('✅ Photo saved to MongoDB:', photo._id);

    return Response.json(
      {
        success: true,
        photo: {
          _id: photo._id,
          imageUrl: photo.imageUrl,
          caption: photo.caption,
          folder: photo.folder,
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('❌ Upload error:', error);
    return Response.json(
      { error: 'Upload failed', message: String(error) },
      { status: 500 }
    );
  }
}
