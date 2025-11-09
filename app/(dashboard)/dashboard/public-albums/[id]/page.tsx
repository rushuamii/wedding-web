"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type PublicAlbum = {
  _id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  photos: string[];
  photosCount?: number;
  createdAt?: string;
};

export default function PublicAlbumViewPage() {
  const params = useParams();
  const router = useRouter();
  const albumId = params?.id as string;
  const [album, setAlbum] = useState<PublicAlbum | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAlbum() {
      try {
        const res = await fetch(`/api/public-albums/${albumId}`);
        if (!res.ok) {
          router.push("/dashboard/public-albums");
          return;
        }
        const data = await res.json();
        setAlbum(data.album);
      } catch (error) {
        console.error("Error fetching album:", error);
        router.push("/dashboard/public-albums");
      } finally {
        setLoading(false);
      }
    }
    if (albumId) fetchAlbum();
  }, [albumId, router]);

  if (loading)
    return (
      <div
        style={{
          textAlign: "center",
          padding: "48px",
          color: "#9ca3af",
        }}
      >
        Loading...
      </div>
    );
  if (!album)
    return (
      <div
        style={{
          textAlign: "center",
          padding: "48px",
          color: "#9ca3af",
        }}
      >
        Album not found.
      </div>
    );

  return (
    <div style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
      {/* Header */}
      <Link
        href="/dashboard/public-albums"
        style={{
          color: "#ec4899",
          textDecoration: "none",
          fontWeight: "600",
          fontSize: "14px",
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          marginBottom: "24px",
        }}
      >
        ← Back to Albums
      </Link>

      <div style={{ marginTop: "24px", marginBottom: "32px" }}>
        <h1
          style={{
            fontSize: "32px",
            fontWeight: "bold",
            marginBottom: "8px",
            color: "#1f2937",
          }}
        >
          {album.title} 📸
        </h1>

        {album.description && (
          <p
            style={{
              color: "#6b7280",
              fontSize: "15px",
              marginBottom: "16px",
            }}
          >
            {album.description}
          </p>
        )}

        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <span
            style={{
              background: "#d1fae5",
              color: "#065f46",
              padding: "6px 14px",
              borderRadius: "16px",
              fontSize: "13px",
              fontWeight: "600",
            }}
          >
            {album.isPublic ? "Public" : "Private"}
          </span>
          <span style={{ color: "#6b7280", fontSize: "14px" }}>
            📷 {album.photosCount || album.photos.length} photos
          </span>
        </div>
      </div>

      {/* Photos Gallery */}
      <div>
        <h2
          style={{
            fontSize: "20px",
            fontWeight: "600",
            marginBottom: "20px",
            color: "#1f2937",
          }}
        >
          Photos Gallery
        </h2>

        {album.photos && album.photos.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "20px",
            }}
          >
            {album.photos.map((photoUrl, idx) => (
              <div
                key={idx}
                style={{
                  background: "white",
                  borderRadius: "12px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  overflow: "hidden",
                  border: "1px solid #e5e7eb",
                  transition: "transform 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.02)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <img
                  src={photoUrl}
                  alt={`Photo ${idx + 1}`}
                  style={{
                    width: "100%",
                    height: "280px",
                    objectFit: "cover",
                  }}
                />
                <div style={{ padding: "12px" }}>
                  <p
                    style={{
                      fontSize: "13px",
                      color: "#9ca3af",
                      margin: 0,
                    }}
                  >
                    No caption
                  </p>
                  <div
                    style={{
                      marginTop: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      color: "#9ca3af",
                      fontSize: "12px",
                    }}
                  >
                    <span>❤️ 0</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "64px",
              background: "#f9fafb",
              borderRadius: "12px",
              color: "#9ca3af",
            }}
          >
            <p style={{ fontSize: "16px", marginBottom: "8px" }}>
              No photos in this album yet.
            </p>
            <p style={{ fontSize: "14px" }}>Upload photos to see them here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
