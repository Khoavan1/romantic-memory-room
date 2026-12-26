import React from "react";
import { X } from "lucide-react";

export function NotePopup({ note, onClose }) {
  if (!note) return null;
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="note-popup-card">
        <button className="modal-close-x" onClick={onClose} aria-label="Đóng">
          <X size={16} />
        </button>
        {note.eyebrow && <p className="note-eyebrow">{note.eyebrow}</p>}
        {note.title && <h3 className="note-title">{note.title}</h3>}
        <p className="note-body">{note.message || note.body}</p>
        {note.signature && <p className="note-sig">{note.signature}</p>}
        <button className="done-pink-btn" onClick={onClose}>
          Đóng lại
        </button>
      </div>
    </div>
  );
}
