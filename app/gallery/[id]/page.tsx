"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Photo = {
  imageUrl: string;
  caption?: string;
  likes?: number;
};

type PublicAlbum = {
  _id: string;
  title: string;
  description?: string;
  coupleNames?: string;
  isPublic: boolean;
  photos: Photo[]; // changed to array of objects
  createdAt?: string;
};

export default function GalleryAlbumPage() {
  const params = useParams();
  const albumId = params?.id as string;
  const [album, setAlbum] = useState<PublicAlbum | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAlbum() {
      if (!albumId) {
        setError("No album ID provided");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/public-albums/${albumId}`);

        if (!res.ok) {
          setError("Failed to load album");
          setLoading(false);
          return;
        }

        const data = await res.json();

        if (data.album) {
          // If photos are plain strings, map them to objects:
          const photos =
            typeof data.album.photos[0] === "string"
              ? data.album.photos.map((url: string) => ({
                  imageUrl: url,
                  caption: "No caption",
                  likes: 0,
                }))
              : data.album.photos;

          setAlbum({ ...data.album, photos });
        } else {
          setError("Album not found");
        }
      } catch (err) {
        setError("Error loading album");
      } finally {
        setLoading(false);
      }
    }

    fetchAlbum();
  }, [albumId]);

  if (loading) {
    return (
      <div className="text-center p-12">
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>⏳</div>
        <p>Loading album...</p>
      </div>
    );
  }

  if (error || !album) {
    return (
      <div className="text-center p-12">
        <h1 className="text-2xl font-bold mb-4 text-red-600">
          {error || "Album not found"}
        </h1>
        <Link href="/" className="text-pink-500 font-bold underline">
          ← Back to Albums
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pt-6 px-6">
      <div className="max-w-4xl mx-auto px-6">
        <Link href="/" className="text-pink-500 mb-6 inline-block font-medium">
          ← Back to Albums
        </Link>

        <h1 className="text-4xl font-extrabold mb-2 text-gray-900 flex items-center gap-3">
          {album.coupleNames || album.title} <span>📸</span>
        </h1>

        <div className="inline-block bg-green-200 text-green-700 px-3 py-1 rounded-full text-sm font-semibold mb-4">
          Public
        </div>
        <span className="text-gray-600 ml-2 text-sm font-semibold">
          📷 {album.photos.length} photos
        </span>

        <h2 className="text-lg font-semibold mt-8 mb-4 text-gray-800">
          Photos Gallery
        </h2>

        {album.photos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {album.photos.map(({ imageUrl, caption, likes }, idx) => (
              <div
                key={idx}
                className="relative rounded-lg shadow-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform duration-300"
                onClick={() => setSelectedPhoto(imageUrl)}
              >
                <img
                  src={imageUrl}
                  alt={caption || `Photo ${idx + 1}`}
                  className="w-full h-48 object-cover"
                />
                <div className="p-3 bg-white">
                  <p className="text-sm text-gray-400">
                    {caption || "No caption"}
                  </p>
                  <div className="text-pink-600 flex items-center gap-1 mt-1">
                    <span>❤️</span>
                    <span>{likes ?? 0}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-16 bg-white rounded-lg text-gray-400 border border-gray-200">
            <div style={{ fontSize: "64px", marginBottom: "16px" }}>📸</div>
            <p>No photos in this album yet.</p>
          </div>
        )}

        {/* Lightbox Modal */}
        {selectedPhoto && (
          <div
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-50 cursor-pointer"
          >
            <div
              className="max-w-5xl max-h-full relative"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selectedPhoto}
                alt="Selected photo"
                className="max-w-full max-h-[90vh] rounded-lg"
              />
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-[-40px] right-0 bg-white rounded-full w-10 h-10 text-3xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
