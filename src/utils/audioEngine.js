/**
 * Trình phát nhạc cho Romantic Memory Room.
 * Playlist dùng MP3 CBR chuẩn (audio/mpeg) để tương thích rộng với Edge/Chrome.
 * Khi phát lỗi, engine kiểm tra HTTP status và Content-Type để phân biệt
 * file không được copy đúng vị trí với lỗi giải mã thật sự.
 */
const CHORD_BANKS = [
  [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 392.0],
  ],
  [
    [293.66, 369.99, 440.0, 554.37],
    [246.94, 293.66, 369.99, 440.0],
    [196.0, 246.94, 369.99, 440.0],
    [220.0, 277.18, 329.63, 440.0],
  ],
  [
    [246.94, 311.13, 369.99, 440.0],
    [207.65, 246.94, 311.13, 369.99],
    [164.81, 207.65, 246.94, 311.13],
    [185.0, 233.08, 277.18, 369.99],
  ],
];

export class RomanticAudioEngine {
  constructor() {
    this.audio = new Audio();
    this.audio.preload = "auto";
    this.audio.loop = true;
    this.audio.volume = 0.9;
    this.audio.playsInline = true;
    this.audioCtx = null;
    this.synthTimer = null;
    this.chordStep = 0;
    this.isMuted = false;
    this.isPlaying = false;
    this.currentTrack = null;
    this.lastError = null;
    this.lastHttpStatus = null;
    this.lastMediaErrorCode = null;

    this.audio.addEventListener("error", () => {
      this.lastMediaErrorCode = this.audio.error?.code ?? null;
      this.isPlaying = false;
    });
    this.audio.addEventListener("playing", () => {
      this.isPlaying = true;
      this.lastError = null;
    });
    this.audio.addEventListener("pause", () => {
      if (this.audio.ended || this.audio.error) this.isPlaying = false;
    });
  }

  _ensureCtx() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx?.state === "suspended") this.audioCtx.resume().catch(() => {});
  }

  _playBellNote(freq, delay, volume = 0.04) {
    if (!this.audioCtx || this.isMuted) return;
    const now = this.audioCtx.currentTime + delay;
    const osc = this.audioCtx.createOscillator();
    const harmonic = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now);
    const hGain = this.audioCtx.createGain();
    hGain.gain.setValueAtTime(0.18, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 1.7);
    harmonic.stop(now + 1.7);
  }

  _startSynth(bankIndex = 0) {
    this._stopSynth();
    this._ensureCtx();
    const bank = CHORD_BANKS[bankIndex % CHORD_BANKS.length];
    const playStep = () => {
      const chord = bank[this.chordStep % bank.length];
      chord.forEach((freq, index) => {
        this._playBellNote(index === 3 ? freq * 2 : freq, index * 0.25, index === 3 ? 0.03 : 0.042);
      });
      this.chordStep += 1;
    };
    playStep();
    this.synthTimer = window.setInterval(playStep, 2350);
  }

  _stopSynth() {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  async _checkAudioUrl(url) {
    try {
      const response = await fetch(url, { method: "HEAD", cache: "no-store" });
      return {
        status: response.status,
        contentType: response.headers.get("content-type") || "",
        contentLength: response.headers.get("content-length") || "",
      };
    } catch (error) {
      return { status: null, contentType: "", contentLength: "", error };
    }
  }

  getPlaybackErrorMessage() {
    const errorName = this.lastError?.name;
    const mediaCode = this.lastMediaErrorCode ?? this.audio.error?.code ?? null;
    const status = this.lastHttpStatus?.status ?? this.lastHttpStatus;
    const contentType = String(this.lastHttpStatus?.contentType || "").toLowerCase();

    if (status === 404) return "Không tìm thấy MP3 (404). Hãy kiểm tra thư mục public/audio trong dự án.";
    if (typeof status === "number" && status >= 400) return `Máy chủ không tải được MP3 (HTTP ${status}).`;
    if (status === 200 && contentType.includes("text/html")) {
      return "Đường dẫn nhạc đang trả về trang HTML, không phải MP3. Hãy chép thư mục public/audio vào đúng thư mục public của dự án.";
    }
    if (errorName === "NotAllowedError") return "Edge/Chrome chặn tự phát. Hãy nhấn Play trực tiếp trên thanh nhạc.";
    if (errorName === "NotSupportedError" || mediaCode === 4) {
      if (status === 200 && contentType && !contentType.includes("audio/mpeg") && !contentType.includes("application/octet-stream")) {
        return `Máy chủ trả Content-Type không phải MP3 (${contentType}). Hãy cập nhật đúng thư mục public.`;
      }
      return "Trình duyệt không đọc được nguồn MP3. Mở trang Kiểm tra nhạc để xem trạng thái file.";
    }
    if (errorName === "AbortError" || mediaCode === 1) return "Việc tải nhạc bị gián đoạn. Nhấn Play để thử lại.";
    if (mediaCode === 2) return "Không tải được file nhạc do lỗi mạng hoặc đường dẫn. Hãy kiểm tra public/audio.";
    if (mediaCode === 3) return "MP3 đã tải nhưng trình duyệt báo lỗi giải mã. Hãy gửi ảnh trang Kiểm tra nhạc.";
    return "Không phát được nhạc. Mở trang Kiểm tra nhạc để xác định nguyên nhân.";
  }

  async playTrack(track) {
    this.currentTrack = track || null;
    this._stopSynth();
    this.audio.pause();
    this.lastError = null;
    this.lastHttpStatus = null;
    this.lastMediaErrorCode = null;
    this.isPlaying = false;

    if (!track?.audioUrl) {
      this.lastError = new Error("Missing audioUrl");
      return false;
    }

    // Đường dẫn gốc từ thư mục public của Vite. Playlist dùng thư mục riêng /audio/... .
    const sourceUrl = new URL(track.audioUrl, window.location.origin).href;
    this.audio.loop = true;
    this.audio.preload = "auto";
    this.audio.volume = 0.85;
    this.audio.muted = this.isMuted;
    this.audio.removeAttribute("crossorigin");
    this.audio.src = sourceUrl;
    this.audio.load();

    try {
      // Gọi play ngay trong handler click, trước mọi thao tác await.
      const playRequest = this.audio.play();
      if (playRequest && typeof playRequest.then === "function") await playRequest;
      this.isPlaying = !this.audio.paused && !this.audio.error;
      if (!this.isPlaying) throw new Error("Audio element did not enter playing state");
      this.lastError = null;
      return true;
    } catch (error) {
      this.isPlaying = false;
      this.lastError = error;
      console.error(`Không thể phát bài "${track.title}" từ ${sourceUrl}:`, error, this.audio.error);
      // Chẩn đoán sau lần gọi play để không làm mất user activation.
      this.lastHttpStatus = await this._checkAudioUrl(sourceUrl);
      this.lastMediaErrorCode = this.audio.error?.code ?? this.lastMediaErrorCode;
      console.error("Music source diagnostic:", this.lastHttpStatus, "MediaError:", this.audio.error);
      return false;
    }
  }

  pause() {
    this.isPlaying = false;
    this.audio.pause();
    this._stopSynth();
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    this.audio.muted = this.isMuted;
    this.audio.volume = 0.9;
  }

  playChime(type = "soft") {
    this._ensureCtx();
    if (!this.audioCtx || this.isMuted) return;
    if (type === "sparkle") {
      [587.33, 739.99, 880, 1174.66].forEach((freq, index) => {
        this._playBellNote(freq, index * 0.06, 0.032);
      });
    } else if (type === "flip") {
      this._playBellNote(392, 0, 0.02);
      this._playBellNote(523.25, 0.08, 0.018);
    } else {
      this._playBellNote(523.25, 0, 0.025);
    }
  }

  dispose() {
    this.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}
