"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type PublicAlbum = {
  _id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  photos: string[];
  photosCount?: number;
  createdAt?: string;
};

export default function PublicAlbumsDashboardPage() {
  const [albums, setAlbums] = useState<PublicAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingAlbumId, setDeletingAlbumId] = useState<string | null>(null);
  const [modalAlbum, setModalAlbum] = useState<PublicAlbum | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function fetchAlbums() {
      try {
        const res = await fetch("/api/public-albums");
        if (!res.ok) {
          setAlbums([]);
          setLoading(false);
          return;
        }
        const data = await res.json();
        setAlbums(data.albums || []);
      } catch {
        setAlbums([]);
      } finally {
        setLoading(false);
      }
    }
    fetchAlbums();
  }, []);

  // Hide all menus on body click
  useEffect(() => {
    const handleClick = () => {
      document.querySelectorAll('[id^="menu-"]').forEach((el) => {
        (el as HTMLElement).style.display = "none";
      });
    };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  async function confirmDeleteAlbum() {
    if (!modalAlbum?._id) return;
    setDeletingAlbumId(modalAlbum._id);

    try {
      const res = await fetch(`/api/public-albums/${modalAlbum._id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        alert("Failed to delete album");
        setDeletingAlbumId(null);
        return;
      }

      setAlbums((prev) => prev.filter((album) => album._id !== modalAlbum._id));
      setShowDeleteModal(false);
      setModalAlbum(null);
      setDeletingAlbumId(null);
    } catch {
      alert("Error deleting album");
      setDeletingAlbumId(null);
    }
  }

  function openDeleteModal(album: PublicAlbum) {
    setModalAlbum(album);
    setShowDeleteModal(true);
    // hide any open menu
    document.querySelectorAll('[id^="menu-"]').forEach((el) => {
      (el as HTMLElement).style.display = "none";
    });
  }
  function closeDeleteModal() {
    setShowDeleteModal(false);
    setModalAlbum(null);
    setDeletingAlbumId(null);
  }

  return (
    <div style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px",
        }}
      >
        <h1 style={{ fontSize: "28px", fontWeight: "bold", margin: 0 }}>
          My Public Albums
        </h1>
        <button
          onClick={() => router.push("/dashboard/public-albums/create")}
          style={{
            background: "linear-gradient(90deg, #ec4899, #8b5cf6)",
            color: "white",
            padding: "12px 24px",
            borderRadius: "8px",
            border: "none",
            fontWeight: "600",
            fontSize: "14px",
            cursor: "pointer",
          }}
        >
          + New Public Album
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "48px", color: "#9ca3af" }}>
          Loading...
        </div>
      ) : albums.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "48px",
            background: "#f9fafb",
            borderRadius: "12px",
            color: "#6b7280",
          }}
        >
          <p style={{ fontSize: "16px", marginBottom: "16px" }}>
            No public albums yet.
          </p>
          <button
            onClick={() => router.push("/dashboard/public-albums/create")}
            style={{
              color: "#ec4899",
              background: "none",
              border: "none",
              fontWeight: "600",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Create your first album →
          </button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "24px",
          }}
        >
          {albums.map((album) => (
            <div
              key={album._id}
              style={{
                background: "white",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                overflow: "hidden",
                transition: "all 0.2s",
                cursor: "pointer",
                border: "1px solid #e5e7eb",
                position: "relative",
              }}
              onClick={() =>
                router.push(`/dashboard/public-albums/${album._id}`)
              }
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)";
              }}
            >
              {/* Album Cover */}
              <div
                style={{
                  width: "100%",
                  height: "200px",
                  background:
                    album.photos && album.photos.length > 0
                      ? `url(${album.photos[0]}) center/cover`
                      : "linear-gradient(135deg, #ec4899, #8b5cf6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: "48px",
                }}
              >
                {(!album.photos || album.photos.length === 0) && "📸"}
              </div>

              {/* Album Info */}
              <div style={{ padding: "16px" }}>
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "600",
                    marginBottom: "8px",
                    color: "#1f2937",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {album.title}
                </h3>

                {album.description && (
                  <p
                    style={{
                      fontSize: "14px",
                      color: "#6b7280",
                      marginBottom: "12px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {album.description}
                  </p>
                )}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    fontSize: "13px",
                  }}
                >
                  <span
                    style={{
                      background: "#d1fae5",
                      color: "#065f46",
                      padding: "4px 10px",
                      borderRadius: "12px",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    Public
                  </span>
                  <span style={{ color: "#9ca3af" }}>
                    {album.photosCount || album.photos.length} photos
                  </span>
                </div>
              </div>
              {/* Three dot menu */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  document
                    .querySelectorAll('[id^="menu-"]')
                    .forEach(
                      (el) => ((el as HTMLElement).style.display = "none")
                    );
                  const menu = document.getElementById(`menu-${album._id}`);
                  if (menu) {
                    menu.style.display =
                      menu.style.display === "block" ? "none" : "block";
                  }
                }}
                style={{
                  position: "absolute",
                  top: "8px",
                  right: "8px",
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "#fff",
                  boxShadow: "0 1px 5px rgba(0,0,0,0.15)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  cursor: "pointer",
                  userSelect: "none",
                  zIndex: 2,
                }}
                title="Options"
              >
                <svg
                  width="22"
                  height="22"
                  fill="#000"
                  viewBox="0 0 20 20"
                  style={{ filter: "drop-shadow(0 0 2px #2226)" }}
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="10" cy="3" r="2" />
                  <circle cx="10" cy="10" r="2" />
                  <circle cx="10" cy="17" r="2" />
                </svg>
              </div>
              {/* Dropdown menu */}
              <div
                id={`menu-${album._id}`}
                style={{
                  display: "none",
                  position: "absolute",
                  top: "40px",
                  right: "8px",
                  background: "white",
                  borderRadius: "8px",
                  boxShadow: "0 2px 10px rgba(0, 0, 0, 0.12)",
                  zIndex: 10,
                  minWidth: "140px",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => openDeleteModal(album)}
                  disabled={deletingAlbumId === album._id}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 16px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#dc2626",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  {deletingAlbumId === album._id
                    ? "Deleting..."
                    : "Delete Album"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && modalAlbum && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.42)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: "18px",
              maxWidth: "420px",
              width: "90%",
              minHeight: "280px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              boxShadow:
                "0 4px 24px rgba(30,41,59,0.13), 0 2px 8px rgba(236,72,153,0.10)",
              padding: "32px 28px 24px 28px",
              position: "relative",
              textAlign: "center",
            }}
          >
            <div
              style={{
                background: "#fff7ed",
                borderRadius: "50%",
                padding: "12px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 8px rgba(252,211,77,0.12)",
                marginBottom: "14px",
              }}
            >
              <span style={{ fontSize: "36px" }}>⚠️</span>
            </div>
            <h2
              style={{
                fontWeight: 800,
                fontSize: "1.35rem",
                margin: "0 0 10px 0",
                letterSpacing: "0.01em",
              }}
            >
              Delete Album?
            </h2>
            <div
              style={{
                marginBottom: "24px",
                fontSize: "16px",
                color: "#374151",
              }}
            >
              Are you sure you want to delete
              <span style={{ fontWeight: 600, marginLeft: 3, marginRight: 3 }}>
                "{modalAlbum.title}"
              </span>
              ?
              <br />
              This action cannot be undone and all photos will be deleted.
            </div>
            <div
              style={{
                display: "flex",
                width: "100%",
                justifyContent: "center",
                marginTop: "auto",
                gap: 14,
              }}
            >
              <button
                onClick={closeDeleteModal}
                style={{
                  flex: 1,
                  padding: "12px 8px",
                  background: "#f3f4f6",
                  color: "#111827",
                  border: "none",
                  fontWeight: 600,
                  fontSize: "16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  marginRight: 6,
                  transition: "background 0.15s",
                }}
                disabled={deletingAlbumId === modalAlbum._id}
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteAlbum}
                disabled={deletingAlbumId === modalAlbum._id}
                style={{
                  flex: 1,
                  padding: "12px 8px",
                  background: "#dc2626",
                  color: "white",
                  border: "none",
                  fontWeight: 700,
                  fontSize: "16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  marginLeft: 6,
                  opacity: deletingAlbumId === modalAlbum._id ? 0.7 : 1,
                  pointerEvents:
                    deletingAlbumId === modalAlbum._id ? "none" : "auto",
                  transition: "background 0.15s",
                }}
              >
                {deletingAlbumId === modalAlbum._id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
