import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

function getStorageKey(bookId, pageId) {
  return `romantic_room_note_${bookId}_${pageId}`;
}

function personalizeSavedNote(value) {
  return String(value)
    .replace(/\bEmma\b/gi, "Cẩm Nhung")
    .replace(/\bLiam\b/gi, "Khoa Văn");
}

function BookPageArtwork({ page, note }) {
  return (
    <div className="book-page-artwork">
      <div className="book-polaroid">
        <div className="polaroid-tape-strip" />
        {page.photo ? (
          <img src={page.photo} alt={page.caption} className="book-polaroid-img" />
        ) : (
          <div
            className="book-polaroid-img"
            style={{
              background: `linear-gradient(150deg, ${page.palette?.[0] || "#ecc4a0"}, ${
                page.palette?.[1] || "#9d6b76"
              }, ${page.palette?.[2] || "#38252d"})`,
            }}
          />
        )}
        <span className="book-polaroid-cap">{page.caption}</span>
      </div>

      <div className="lined-note-area">
        <p className="book-handwriting">{note || " "}</p>
      </div>
    </div>
  );
}

export function BookModal({ book, recipientName, senderName, onClose, onPageFlipSound }) {
  const [pageIdx, setPageIdx] = useState(0);
  const [flipState, setFlipState] = useState(null);
  const [notesMap, setNotesMap] = useState({});

  useEffect(() => {
    if (!book) return;
    setPageIdx(0);
    setFlipState(null);
    const loaded = {};
    book.pages.forEach((p) => {
      try {
        loaded[p.id] = personalizeSavedNote(localStorage.getItem(getStorageKey(book.id, p.id)) ?? p.defaultText);
      } catch {
        loaded[p.id] = p.defaultText;
      }
    });
    setNotesMap(loaded);
  }, [book]);

  if (!book) return null;

  const page = book.pages[pageIdx] || book.pages[0];
  // Trang mới nằm phía dưới tờ giấy đang lật, tạo cảm giác lật trang thật.
  const visiblePage = flipState?.toPage || page;
  const currentNote = notesMap[visiblePage.id] ?? visiblePage.defaultText;

  const handleInput = (val) => {
    setNotesMap((prev) => ({ ...prev, [visiblePage.id]: val }));
    try {
      localStorage.setItem(getStorageKey(book.id, visiblePage.id), val);
    } catch {
      /* ignore */
    }
  };

  const changePage = (delta) => {
    const nextIndex = pageIdx + delta;
    if (nextIndex < 0 || nextIndex >= book.pages.length || flipState) return;
    if (onPageFlipSound) onPageFlipSound();
    setFlipState({
      fromPage: page,
      toPage: book.pages[nextIndex],
      nextIndex,
      direction: delta > 0 ? "next" : "previous",
    });
  };

  const finishPageFlip = (event) => {
    if (event.target !== event.currentTarget || !flipState) return;
    setPageIdx(flipState.nextIndex);
    setFlipState(null);
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="book-modal-wrap">
        <div className="book-3d-shell" style={{ backgroundColor: book.color }}>
          <button className="modal-close-x" onClick={onClose} aria-label="Đóng sổ">
            <X size={16} />
          </button>

          <div className="book-page book-left">
            <div className="ownership-card">
              <p className="own-eyebrow">CUỐN SỔ NÀY DÀNH TẶNG</p>
              <h2 className="own-name">{recipientName}</h2>
              <p className="own-sender">thương gửi, {senderName}</p>
            </div>
            <p className="book-meta-bottom">
              {book.spineTitle} · {book.volume}
            </p>
          </div>

          <div className="book-page book-right" aria-busy={Boolean(flipState)}>
            <BookPageArtwork page={visiblePage} note={currentNote} />

            {flipState && (
              <div
                className={`page-turn-sheet ${flipState.direction === "next" ? "turn-next" : "turn-previous"}`}
                onAnimationEnd={finishPageFlip}
                aria-hidden="true"
              >
                <div className="page-turn-face page-turn-front">
                  <BookPageArtwork
                    page={flipState.fromPage}
                    note={notesMap[flipState.fromPage.id] ?? flipState.fromPage.defaultText}
                  />
                </div>
                <div className="page-turn-face page-turn-back">
                  <div className="page-turn-back-lines" />
                  <span className="page-turn-back-mark">{book.spineTitle}</span>
                </div>
              </div>
            )}

            <div className="book-pager">
              <button
                className="pager-btn"
                disabled={pageIdx === 0 || Boolean(flipState)}
                onClick={() => changePage(-1)}
                title="Trang trước"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="pager-indicator">
                {flipState ? flipState.nextIndex + 1 : pageIdx + 1} / {book.pages.length}
              </span>
              <button
                className="pager-btn"
                disabled={pageIdx === book.pages.length - 1 || Boolean(flipState)}
                onClick={() => changePage(1)}
                title="Trang tiếp"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {visiblePage.editable && (
          <div className="book-editor-card">
            <span className="editor-label">PAGE {flipState ? flipState.nextIndex + 1 : pageIdx + 1}</span>
            <div className="editor-row">
              <input
                type="text"
                value={currentNote}
                maxLength={140}
                onChange={(e) => handleInput(e.target.value)}
                placeholder="Viết điều em muốn lưu giữ..."
                disabled={Boolean(flipState)}
              />
              <button className="done-pink-btn" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
