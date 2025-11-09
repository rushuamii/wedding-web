"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface PublicAlbum {
  _id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  photos: string[];
  photosCount?: number;
  createdAt?: string;
}

export default function GalleryShowcase() {
  const [albums, setAlbums] = useState<PublicAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    loadPublicAlbums();
  }, []);

  const loadPublicAlbums = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/public-albums");
      const data = await response.json();

      if (data.albums) {
        // Filter only public albums
        const publicAlbums = data.albums.filter(
          (album: PublicAlbum) => album.isPublic
        );
        setAlbums(publicAlbums);
      } else {
        setError("Failed to load gallery");
      }
    } catch (err) {
      console.error("Error loading albums:", err);
      setError("Error loading albums");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "No date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <section
        style={{
          padding: "60px 20px",
          background: "#fff",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>⏳</div>
        <p style={{ color: "#6b7280" }}>Loading gallery...</p>
      </section>
    );
  }

  if (error || albums.length === 0) {
    return (
      <section
        style={{
          padding: "60px 20px",
          background: "linear-gradient(135deg, #fce7f3 0%, #f3e8ff 100%)",
          textAlign: "center",
        }}
      >
        <h2
          style={{
            fontSize: "32px",
            fontWeight: "bold",
            marginBottom: "16px",
            color: "#1f2937",
          }}
        >
          💕 Wedding Gallery
        </h2>
        <p
          style={{
            fontSize: "16px",
            color: "#6b7280",
            marginBottom: "24px",
          }}
        >
          No albums yet! Be the first to feature your wedding on our gallery.
        </p>
        <Link href="/auth/register" style={{ textDecoration: "none" }}>
          <button
            style={{
              padding: "14px 32px",
              background: "linear-gradient(90deg, #ec4899, #a855f7)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            Share Your Wedding
          </button>
        </Link>
      </section>
    );
  }

  return (
    <section
      style={{
        padding: "60px 20px",
        background: "#f9fafb",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <h2
            style={{
              fontSize: "40px",
              fontWeight: "900",
              marginBottom: "12px",
              background: "linear-gradient(90deg, #ec4899, #a855f7)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent" as any,
            }}
          >
            💕 Featured Wedding Albums
          </h2>
          <p
            style={{
              fontSize: "18px",
              color: "#6b7280",
              marginBottom: "24px",
            }}
          >
            Celebrate beautiful wedding moments from our community
          </p>
          <p
            style={{
              fontSize: "14px",
              color: "#9ca3af",
            }}
          >
            {albums.length} {albums.length === 1 ? "Album" : "Albums"} •{" "}
            {albums.reduce(
              (total, album) =>
                total + (album.photosCount || album.photos.length),
              0
            )}{" "}
            Photos
          </p>
        </div>

        {/* Gallery Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "24px",
          }}
        >
          {albums.map((album) => (
            <div
              key={album._id}
              onClick={() => router.push(`/gallery/${album._id}`)}
              style={{
                background: "white",
                borderRadius: "16px",
                overflow: "hidden",
                border: "2px solid #e5e7eb",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                transition: "all 0.3s",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-8px)";
                e.currentTarget.style.boxShadow =
                  "0 12px 32px rgba(236, 72, 153, 0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)";
              }}
            >
              {/* Cover Image */}
              <div
                style={{
                  height: "240px",
                  background:
                    album.photos && album.photos.length > 0
                      ? `url(${album.photos[0]}) center/cover`
                      : "linear-gradient(135deg, #fce7f3 0%, #f3e8ff 100%)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Overlay on Hover */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: "rgba(0, 0, 0, 0.3)",
                    opacity: 0,
                    transition: "opacity 0.3s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontSize: "18px",
                    fontWeight: "bold",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.opacity = "1";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.opacity = "0";
                  }}
                >
                  View Album →
                </div>

                {(!album.photos || album.photos.length === 0) && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      fontSize: "64px",
                    }}
                  >
                    📸
                  </div>
                )}

                {/* Badge */}
                <div
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    background: "rgba(236, 72, 153, 0.9)",
                    color: "white",
                    padding: "6px 12px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                >
                  💍 Wedding
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: "20px" }}>
                {/* Title */}
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    color: "#1f2937",
                    margin: "0 0 8px 0",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {album.title}
                </h3>

                {/* Description */}
                {album.description && (
                  <p
                    style={{
                      fontSize: "14px",
                      color: "#6b7280",
                      margin: "0 0 12px 0",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical" as any,
                    }}
                  >
                    {album.description}
                  </p>
                )}

                {/* Date */}
                {album.createdAt && (
                  <p
                    style={{
                      fontSize: "13px",
                      color: "#ec4899",
                      margin: "0 0 12px 0",
                      fontWeight: "600",
                    }}
                  >
                    📅 {formatDate(album.createdAt)}
                  </p>
                )}

                {/* Photos Count */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 0",
                    borderTop: "2px solid #e5e7eb",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      color: "#6b7280",
                      fontWeight: "600",
                    }}
                  >
                    📷 {album.photosCount || album.photos.length}{" "}
                    {(album.photosCount || album.photos.length) === 1
                      ? "Photo"
                      : "Photos"}
                  </span>
                  <span
                    style={{
                      fontSize: "13px",
                      color: "#8b5cf6",
                      fontWeight: "600",
                    }}
                  >
                    View →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div
          style={{
            marginTop: "60px",
            textAlign: "center",
            padding: "40px",
            background: "linear-gradient(135deg, #fce7f3 0%, #f3e8ff 100%)",
            borderRadius: "16px",
          }}
        >
          <h3
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              marginBottom: "16px",
              color: "#1f2937",
            }}
          >
            Share Your Wedding Story 💑
          </h3>
          <p
            style={{ fontSize: "16px", color: "#6b7280", marginBottom: "24px" }}
          >
            Create your account and feature your wedding on our public gallery!
          </p>
          <Link href="/auth/register" style={{ textDecoration: "none" }}>
            <button
              style={{
                padding: "14px 32px",
                background: "linear-gradient(90deg, #ec4899, #a855f7)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              Get Started
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
