import React from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export function PhotoLightbox({ photos, activeIndex, onChangeIndex, onClose }) {
  if (activeIndex === null || !photos?.length) return null;
  const photo = photos[activeIndex] || photos[0];

  const move = (delta) => {
    const next = (activeIndex + delta + photos.length) % photos.length;
    onChangeIndex(next);
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="lightbox-card lightbox-card--clean">
        <button className="modal-close-x" onClick={onClose} aria-label="Đóng ảnh">
          <X size={16} />
        </button>

        <div className="lightbox-frame">
          {photo.url ? (
            <img src={photo.url} alt="Ảnh kỷ niệm" className="lightbox-img" />
          ) : (
            <div
              className="lightbox-img"
              role="img"
              aria-label="Ảnh kỷ niệm"
              style={{
                background: `linear-gradient(155deg, ${photo.palette?.[0] || "#f6bf8c"}, ${photo.palette?.[1] || "#b5695b"} 60%, ${photo.palette?.[2] || "#402527"})`,
              }}
            />
          )}
        </div>

        <div className="lightbox-info lightbox-info--clean">
          <div className="lightbox-nav">
            <button className="pager-btn" onClick={() => move(-1)} title="Ảnh trước" aria-label="Ảnh trước">
              <ChevronLeft size={16} />
            </button>
            <span className="pager-indicator" aria-live="polite">
              {activeIndex + 1} / {photos.length}
            </span>
            <button className="pager-btn" onClick={() => move(1)} title="Ảnh tiếp" aria-label="Ảnh tiếp">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
