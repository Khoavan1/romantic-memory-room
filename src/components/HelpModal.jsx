import React from "react";
import { X } from "lucide-react";

export function HelpModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="note-popup-card help-modal-card">
        <button className="modal-close-x" onClick={onClose} aria-label="Đóng">
          <X size={16} />
        </button>
        <p className="note-eyebrow">HƯỚNG DẪN KHÁM PHÁ</p>
        <h3 className="note-title">Tương tác trong căn phòng 3D</h3>
        <ul className="help-list">
          <li><strong>Hộp đĩa CD / Nút Play:</strong> Đĩa bay vào máy DVD và bật thước phim kỷ niệm kèm timecode.</li>
          <li><strong>Máy phát DVD:</strong> Bấm vào máy để zoom cận cảnh; dùng các nút phía dưới để Play/Pause, đổi video hoặc tắt màn hình.</li>
          <li><strong>4 cuốn sổ bên trái:</strong> Bấm vào từng cuốn để mở album 3D, lật trang và gõ lưu lời nhắn trực tiếp.</li>
          <li><strong>Khung Polaroid trên tường:</strong> Khung trang trí để trống; khung ảnh gỗ trên bàn vẫn có thể bấm để xem ảnh lớn.</li>
          <li><strong>Bánh kem & Ngọn nến:</strong> Thắp sáng nến sinh nhật, tạo tia sáng và hiện lời chúc.</li>
          <li><strong>Thư tình, ấm trà, bánh quy, bắp rang, máy game:</strong> Bấm vào từng món để xem lời nhắn nhỏ đi kèm.</li>
        </ul>
        <button className="done-pink-btn" onClick={onClose}>
          Đã hiểu
        </button>
      </div>
    </div>
  );
}
