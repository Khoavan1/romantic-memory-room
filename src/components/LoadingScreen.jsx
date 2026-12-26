import React from "react";

export function LoadingScreen({ visible }) {
  if (!visible) return null;
  return (
    <div className="loading-screen">
      <div className="loading-flower" aria-hidden="true">✿</div>
      <p className="loading-text">Đang chuẩn bị căn phòng kỷ niệm...</p>
    </div>
  );
}
