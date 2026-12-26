import React from "react";
import { Disc3, Pause, Play, Power, RotateCcw, SkipForward, Volume2, VolumeX } from "lucide-react";

function EjectIcon({ size = 15 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="12 5 5 14 19 14" />
      <line x1="5" y1="19" x2="19" y2="19" />
    </svg>
  );
}

export function BottomControls({
  isMuted,
  dvdState,
  onToggleMute,
  onPlayEject,
  onToggleDvdPlay,
  onToggleDvdPower,
  onNextVideo,
  onResetCamera,
}) {
  const showDvdExtra = dvdState.activeZoom === "dvd" || dvdState.activeZoom === "item:dvd";
  return (
    <div className="bottom-controls">
      <button className="cream-circle-btn" onClick={onToggleMute} title={isMuted ? "Bật âm" : "Tắt âm"}>
        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>

      <button className="cream-pill-btn" onClick={onPlayEject}>
        {dvdState.isDiscInserted ? (
          <>
            <EjectIcon size={15} />
            <span>Eject</span>
          </>
        ) : (
          <>
            <Disc3 size={15} />
            <span>Play</span>
          </>
        )}
      </button>

      {showDvdExtra && dvdState.isDiscInserted && !dvdState.isLoadingDisc && (
        <>
          <button className="cream-circle-btn" onClick={onToggleDvdPlay} title="Phát / Tạm dừng video">
            {dvdState.isPlayingVideo ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button className="cream-circle-btn" onClick={onNextVideo} title="Đoạn video khác">
            <SkipForward size={15} />
          </button>
          <button className="cream-circle-btn" onClick={onToggleDvdPower} title="Bật / Tắt màn hình">
            <Power size={15} />
          </button>
        </>
      )}

      <button
        className="cream-pill-btn overview-control"
        onClick={onResetCamera}
        title="Thu camera về góc nhìn toàn cảnh"
        aria-label="Trở về góc nhìn toàn cảnh"
      >
        <RotateCcw size={14} />
        <span>Toàn cảnh</span>
      </button>
    </div>
  );
}
