import React, { useCallback, useEffect, useRef, useState } from "react";
import { ROOM_CONFIG } from "./config/content.js";
import { RomanticAudioEngine } from "./utils/audioEngine.js";
import { MemoryRoomEngine } from "./three/MemoryRoomEngine.js";
import { LoadingScreen } from "./components/LoadingScreen.jsx";
import { IntroOverlay } from "./components/IntroOverlay.jsx";
import { MusicPlayer } from "./components/MusicPlayer.jsx";
import { BottomControls } from "./components/BottomControls.jsx";
import { BookModal } from "./components/BookModal.jsx";
import { PhotoLightbox } from "./components/PhotoLightbox.jsx";
import { NotePopup } from "./components/NotePopup.jsx";
import { HelpModal } from "./components/HelpModal.jsx";

export default function App() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const audioRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [introPhase, setIntroPhase] = useState("envelope"); // envelope | blooming | done
  const [hoverLabel, setHoverLabel] = useState(null);

  // Music state
  const [trackIndex, setTrackIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicStatus, setMusicStatus] = useState("");
  const [isMuted, setIsMuted] = useState(false);

  // DVD state
  const [dvdState, setDvdState] = useState({
    isDiscInserted: false,
    isLoadingDisc: false,
    isPlayingVideo: false,
    isScreenOn: true,
    currentVideoIndex: 0,
    activeZoom: "overview",
    timecode: "00:00:00",
  });

  // Modals state
  const [activeBook, setActiveBook] = useState(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);
  const [activeNote, setActiveNote] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);

  const anyModalOpen = Boolean(activeBook || activePhotoIndex !== null || activeNote || helpOpen);

  useEffect(() => {
    audioRef.current = new RomanticAudioEngine();
    return () => {
      audioRef.current?.dispose();
    };
  }, []);

  const handleSelect3D = useCallback((id, meta) => {
    const engine = engineRef.current;
    const audio = audioRef.current;
    if (!engine) return;

    if (id === "cdCase") {
      audio?.playChime("soft");
      engine.insertOrEjectDisc();
      return;
    }

    if (id === "dvd") {
      audio?.playChime("soft");
      return;
    }

    if (id.startsWith("book_")) {
      const idx = meta.bookIndex ?? Number(id.split("_")[1]);
      audio?.playChime("flip");
      setActiveBook(ROOM_CONFIG.books[idx] || ROOM_CONFIG.books[0]);
      return;
    }

    if (id === "photoFrame") {
      audio?.playChime("soft");
      setActivePhotoIndex(meta.photoIndex ?? 0);
      return;
    }

    if (id === "loveNote") {
      audio?.playChime("flip");
      setActiveNote({
        eyebrow: ROOM_CONFIG.loveNoteCard.eyebrow,
        title: "Thư gửi Cẩm Nhung",
        body: ROOM_CONFIG.loveNoteCard.body,
        signature: ROOM_CONFIG.loveNoteCard.signature,
      });
      return;
    }

    if (id === "cake") {
      audio?.playChime("sparkle");
      engine.triggerCakeCelebration();
      setActiveNote(ROOM_CONFIG.birthdayWish);
      return;
    }

    if (id === "candle") {
      audio?.playChime("sparkle");
      engine.triggerCandleWish();
      setActiveNote(ROOM_CONFIG.itemMessages.candle);
      return;
    }

    if (id === "cookies") {
      audio?.playChime("soft");
      setActiveNote(ROOM_CONFIG.itemMessages.cookies);
      return;
    }

    if (ROOM_CONFIG.itemMessages[id]) {
      audio?.playChime("soft");
      setActiveNote(ROOM_CONFIG.itemMessages[id]);
    }
  }, []);

  useEffect(() => {
    if (!mountRef.current) return;
    let cancelled = false;

    const init = async () => {
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          /* tiếp tục ngay cả khi font chậm */
        }
      }
      if (cancelled) return;

      const engine = new MemoryRoomEngine(mountRef.current, ROOM_CONFIG, {
        onHover: setHoverLabel,
        onSelect: handleSelect3D,
        onDvdStateChange: setDvdState,
      });
      engineRef.current = engine;
      setIsLoading(false);
    };

    init();

    return () => {
      cancelled = true;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [handleSelect3D]);

  useEffect(() => {
    engineRef.current?.setModalOpen(anyModalOpen);
  }, [anyModalOpen]);

  const startMusicTrack = (index) => {
    const track = ROOM_CONFIG.playlist[index];
    const player = audioRef.current;
    if (!player || !track) {
      setIsMusicPlaying(false);
      setMusicStatus("Không tìm thấy bài nhạc.");
      return;
    }

    setMusicStatus("Đang tải nhạc...");
    // playTrack gọi audio.play() ngay trong cùng thao tác click để đáp ứng
    // chính sách autoplay của Chrome/Edge.
    player.playTrack(track).then((success) => {
      setIsMusicPlaying(Boolean(success));
      setMusicStatus(success ? "" : (player.getPlaybackErrorMessage?.() || "Không phát được. Nhấn Play để thử lại."));
    }).catch((error) => {
      console.error("Music playback failed:", error);
      setIsMusicPlaying(false);
      setMusicStatus(player.getPlaybackErrorMessage?.() || `Không phát được (${error?.name || "lỗi không rõ"}).`);
    });
  };

  const handleOpenEnvelope = () => {
    if (!isMusicPlaying) startMusicTrack(trackIndex);
    setIntroPhase("blooming");
    engineRef.current?.startIntroFlowers(() => {
      setIntroPhase("done");
    });
  };

  const handleSkipIntro = () => {
    engineRef.current?.skipIntro();
    setIntroPhase("done");
  };

  const handleCloseNote = () => {
    setActiveNote(null);
    engineRef.current?.resetCamera();
  };

  const handleToggleMusic = () => {
    if (isMusicPlaying) {
      audioRef.current?.pause();
      setIsMusicPlaying(false);
      setMusicStatus("");
    } else {
      startMusicTrack(trackIndex);
    }
  };

  const handleChangeTrack = (delta) => {
    const len = ROOM_CONFIG.playlist.length;
    const next = (trackIndex + delta + len) % len;
    setTrackIndex(next);
    startMusicTrack(next);
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    audioRef.current?.setMuted(next);
    engineRef.current?.setDvdMuted(next);
  };

  const closeBook = () => {
    setActiveBook(null);
    engineRef.current?.resetCamera();
  };

  const closeLightbox = () => {
    setActivePhotoIndex(null);
    engineRef.current?.resetCamera();
  };

  return (
    <div className="app-root">
      {/* Canvas 3D Three.js */}
      <div className="canvas-mount" ref={mountRef} />
      <div className="vignette-layer" />

      {/* Màn tải tài nguyên */}
      <LoadingScreen visible={isLoading} />

      {/* Thanh nhạc viên thuốc phía trên */}
      <MusicPlayer
        track={ROOM_CONFIG.playlist[trackIndex]}
        isPlaying={isMusicPlaying}
        status={musicStatus}
        onToggle={handleToggleMusic}
        onPrev={() => handleChangeTrack(-1)}
        onNext={() => handleChangeTrack(1)}
      />

      {/* Màn mở đầu phong bì & chữ Tap to reveal khi hoa hồng nở */}
      {!isLoading && (
        <IntroOverlay
          phase={introPhase}
          hint={ROOM_CONFIG.introHint}
          revealText={ROOM_CONFIG.revealButtonText}
          onOpenEnvelope={handleOpenEnvelope}
          onSkip={handleSkipIntro}
        />
      )}

      {/* Nhãn vật thể khi rê chuột trong phòng */}
      {introPhase === "done" && !anyModalOpen && hoverLabel && (
        <div className="hover-tooltip">{hoverLabel}</div>
      )}

      {/* Thanh điều khiển phía dưới */}
      {introPhase === "done" && (
        <BottomControls
          isMuted={isMuted}
          dvdState={dvdState}
          onToggleMute={handleToggleMute}
          onPlayEject={() => engineRef.current?.insertOrEjectDisc()}
          onToggleDvdPlay={() => engineRef.current?.toggleDvdPlayPause()}
          onToggleDvdPower={() => engineRef.current?.toggleDvdPower()}
          onNextVideo={() => engineRef.current?.switchDvdVideo(1)}
          onResetCamera={() => engineRef.current?.resetCamera()}
        />
      )}

      {/* Nút Help góc dưới phải */}
      <button className="help-corner-btn" onClick={() => setHelpOpen(true)}>
        Help
      </button>

      {/* Modals tương tác */}
      <BookModal
        book={activeBook}
        recipientName={ROOM_CONFIG.recipientName}
        senderName={ROOM_CONFIG.senderName}
        onClose={closeBook}
        onPageFlipSound={() => audioRef.current?.playChime("flip")}
      />

      <PhotoLightbox
        photos={ROOM_CONFIG.galleryPhotos}
        activeIndex={activePhotoIndex}
        onChangeIndex={setActivePhotoIndex}
        onClose={closeLightbox}
      />

      <NotePopup note={activeNote} onClose={handleCloseNote} />
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
