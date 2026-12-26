import React from "react";
import { Music, Pause, Play, SkipBack, SkipForward } from "lucide-react";

export function MusicPlayer({ track, isPlaying, status = "", onToggle, onPrev, onNext }) {
  return (
    <header className="music-pill" aria-label="Trình phát nhạc">
      <div className="music-badge">
        <Music size={14} />
      </div>
      <div className="music-meta">
        <span className="music-title">{track?.title || "Romantic Track"}</span>
        {track?.artist && <span className="music-artist">{track.artist}</span>}
        {status && <span className="music-status" role="status">{status}</span>}
        {status && track?.audioUrl && (
          <a
            className="music-test-link"
            href="/test-audio.html"
            target="_blank"
            rel="noreferrer"
            title="Mở trang kiểm tra độc lập cho cả ba file nhạc"
          >
            Kiểm tra 3 file nhạc
          </a>
        )}
      </div>
      <div className="music-actions">
        <button className="music-sub-btn" onClick={onPrev} title="Bài trước">
          <SkipBack size={14} />
        </button>
        <button className="music-play-btn" onClick={onToggle} title={isPlaying ? "Tạm dừng" : "Phát nhạc"}>
          {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
        </button>
        <button className="music-sub-btn" onClick={onNext} title="Bài kế tiếp">
          <SkipForward size={14} />
        </button>
      </div>
    </header>
  );
}
