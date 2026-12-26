import * as THREE from "three";

const loader = new THREE.TextureLoader();
loader.setCrossOrigin("anonymous");

function makeCanvas(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d") };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Tải ảnh tùy chỉnh từ config, tự fallback về CanvasTexture minh họa nếu trống hoặc lỗi */
export function loadImageOrFallback(url, fallbackCanvasFn) {
  const fallbackTex = finalizeTexture(fallbackCanvasFn());
  if (!url) return fallbackTex;
  const target = fallbackTex;
  loader.load(
    url,
    (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      target.image = loaded.image;
      target.needsUpdate = true;
    },
    undefined,
    () => {}
  );
  return target;
}

/** Gạch men màu kem kèm họa tiết hoa 4 cánh xanh nhỏ đúng như video */
export function createCeramicTileTextures() {
  const size = 512;
  const tiles = 4;
  const step = size / tiles;

  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);

  ctx.fillStyle = "#c9a886";
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#404040";
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const tx = x * step;
      const ty = y * step;
      const g = ctx.createLinearGradient(tx, ty, tx + step, ty + step);
      const warmShift = (x + y) % 2 === 0 ? "#f2e0c8" : "#edd8be";
      g.addColorStop(0, warmShift);
      g.addColorStop(0.55, "#ebd5ba");
      g.addColorStop(1, "#e2c8aa");
      ctx.fillStyle = g;
      ctx.fillRect(tx + 3, ty + 3, step - 6, step - 6);

      // Viền sáng ceramic
      ctx.strokeStyle = "rgba(255,248,236,0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(tx + 4, ty + 4, step - 8, step - 8);

      // Bump map
      bCtx.fillStyle = "#efefef";
      bCtx.fillRect(tx + 4, ty + 4, step - 8, step - 8);

      // Họa tiết nhánh cây / hoa 4 cánh nhỏ màu xanh rêu & đất nung ở giữa mỗi viên
      const cx = tx + step / 2;
      const cy = ty + step / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = "#5c7555";
      ctx.globalAlpha = 0.72;
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((Math.PI / 2) * i + Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, -10, 4.2, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "#c07d63";
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#485c42";
      ctx.beginPath();
      ctx.ellipse(-10, 12, 5.5, 2.2, -0.5, 0, Math.PI * 2);
      ctx.ellipse(10, 12, 5.5, 2.2, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  return {
    map: finalizeTexture(cColor, { repeatX: 3.2, repeatY: 2.0 }),
    bumpMap: finalizeTexture(cBump, { repeatX: 3.2, repeatY: 2.0, srgb: false }),
  };
}

/** Mặt bàn kem vintage có vân đá mờ nhẹ */
export function createCountertopTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = "#f2e5d4";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(182, 148, 120, 0.06)" : "rgba(255, 250, 240, 0.14)";
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2 });
}

/** Minh họa nghệ thuật lãng mạn dùng cho Polaroid, bìa CD, khung ảnh khi chưa chèn ảnh thật */
export function drawRomanticSceneCanvas(theme = "couple", palette = ["#f4c39b", "#a2635f", "#382328"], size = 512) {
  const { canvas, ctx } = makeCanvas(size, size);
  const bg = ctx.createLinearGradient(0, 0, size * 0.4, size);
  bg.addColorStop(0, palette[0] || "#f4c39b");
  bg.addColorStop(0.58, palette[1] || "#a2635f");
  bg.addColorStop(1, palette[2] || "#382328");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  if (theme === "couple") {
    ctx.fillStyle = "rgba(255, 232, 198, 0.42)";
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.34, size * 0.24, 0, Math.PI * 2);
    ctx.fill();
    // Bóng dáng đôi lứa ấm áp
    ctx.fillStyle = "rgba(44, 24, 26, 0.8)";
    ctx.beginPath();
    ctx.arc(size * 0.41, size * 0.46, size * 0.095, 0, Math.PI * 2);
    ctx.arc(size * 0.59, size * 0.41, size * 0.105, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(size * 0.42, size * 0.86, size * 0.19, size * 0.34, 0.1, 0, Math.PI * 2);
    ctx.ellipse(size * 0.61, size * 0.86, size * 0.21, size * 0.38, -0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme === "cityNight") {
    ctx.fillStyle = "#18141f";
    for (let i = 0; i < 8; i++) {
      const bw = size / 7;
      const bh = size * (0.28 + ((i * 37) % 35) / 100);
      ctx.fillRect(i * bw - 10, size - bh, bw - 4, bh);
      ctx.fillStyle = "rgba(255, 214, 130, 0.72)";
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if ((i + r + c) % 2 === 0) {
            ctx.fillRect(i * bw + 8 + c * 18, size - bh + 20 + r * 26, 8, 12);
          }
        }
      }
      ctx.fillStyle = "#18141f";
    }
    ctx.fillStyle = "rgba(255, 232, 185, 0.9)";
    ctx.beginPath();
    ctx.arc(size * 0.76, size * 0.22, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme === "cafe") {
    ctx.fillStyle = "rgba(255, 244, 224, 0.32)";
    ctx.fillRect(0, size * 0.65, size, size * 0.35);
    ctx.fillStyle = "#6b4735";
    ctx.beginPath();
    ctx.roundRect(size * 0.3, size * 0.44, size * 0.4, size * 0.3, 18);
    ctx.fill();
    ctx.fillStyle = "#fff5e6";
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.46, size * 0.17, size * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,250,240,0.72)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(size * 0.44, size * 0.37);
    ctx.quadraticCurveTo(size * 0.4, size * 0.28, size * 0.46, size * 0.2);
    ctx.moveTo(size * 0.56, size * 0.37);
    ctx.quadraticCurveTo(size * 0.61, size * 0.28, size * 0.55, size * 0.2);
    ctx.stroke();
  } else if (theme === "picnic") {
    ctx.fillStyle = "#5c8056";
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.94, size * 0.78, size * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#faf3e3";
    ctx.beginPath();
    ctx.moveTo(size * 0.18, size * 0.88);
    ctx.lineTo(size * 0.82, size * 0.88);
    ctx.lineTo(size * 0.68, size * 0.64);
    ctx.lineTo(size * 0.32, size * 0.64);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d96c6c";
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.73, size * 0.07, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // sunsetHill
    ctx.fillStyle = "rgba(255, 240, 200, 0.85)";
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.56, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(62, 42, 54, 0.78)";
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.quadraticCurveTo(size * 0.32, size * 0.58, size * 0.62, size * 0.76);
    ctx.quadraticCurveTo(size * 0.84, size * 0.62, size, size * 0.72);
    ctx.lineTo(size, size);
    ctx.closePath();
    ctx.fill();
  }

  // Hạt film vintage nhẹ
  ctx.fillStyle = "rgba(255,250,240,0.06)";
  for (let i = 0; i < 650; i++) {
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }
  return canvas;
}

/** Texture đĩa CD ánh cầu vồng in ảnh kỷ niệm */
export function createCDDiscTexture(coverUrl, palette, theme) {
  const { canvas, ctx } = makeCanvas(512, 512);
  const cx = 256;
  const cy = 256;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2);
  ctx.clip();

  const art = drawRomanticSceneCanvas(theme, palette, 512);
  ctx.drawImage(art, 0, 0);

  // Phủ ánh cầu vồng ánh xà cừ CD
  const conic = ctx.createConicGradient(0, cx, cy);
  conic.addColorStop(0, "rgba(255,255,255,0.22)");
  conic.addColorStop(0.22, "rgba(180,225,255,0.28)");
  conic.addColorStop(0.45, "rgba(255,205,230,0.24)");
  conic.addColorStop(0.7, "rgba(220,255,215,0.26)");
  conic.addColorStop(1, "rgba(255,255,255,0.22)");
  ctx.fillStyle = conic;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // Đục lỗ tâm đĩa
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();

  const tex = finalizeTexture(canvas);
  if (coverUrl) {
    loader.load(
      coverUrl,
      (imgTex) => {
        ctx.clearRect(0, 0, 512, 512);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 248, 0, Math.PI * 2);
        ctx.clip();
        // Ảnh phủ kín toàn bộ mặt đĩa (full-bleed), crop cân đối theo hình tròn.
        // Không thu nhỏ ảnh vào giữa đĩa và không kéo méo tỷ lệ.
        const source = imgTex.image;
        const iw = source?.naturalWidth || source?.width || 1;
        const ih = source?.naturalHeight || source?.height || 1;
        ctx.fillStyle = "#eee5d7";
        ctx.fillRect(0, 0, 512, 512);
        const scale = Math.max(496 / iw, 496 / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.drawImage(source, (512 - dw) / 2, (512 - dh) / 2, dw, dh);
        ctx.fillStyle = "rgba(255,255,255,0.14)";
        ctx.fillRect(0, 0, 512, 512);
        ctx.restore();
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(cx, cy, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        tex.needsUpdate = true;
      },
      undefined,
      () => {}
    );
  }
  return tex;
}

/** Gáy sách dựng đứng bên trái */
export function createBookSpineTexture(book) {
  const { canvas, ctx } = makeCanvas(256, 1024);
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, book.darkColor);
  g.addColorStop(0.22, book.color);
  g.addColorStop(0.78, book.color);
  g.addColorStop(1, book.darkColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 1024);

  // Vạch vàng vintage
  ctx.fillStyle = "rgba(255, 245, 224, 0.35)";
  ctx.fillRect(0, 128, 256, 10);
  ctx.fillRect(0, 886, 256, 10);

  // Ký hiệu nhỏ
  ctx.fillStyle = "#fff9ed";
  ctx.font = "700 68px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(book.symbol || "✿", 128, 220);

  // Tên sách chạy dọc
  ctx.save();
  ctx.translate(128, 560);
  ctx.rotate(Math.PI / 2);
  ctx.font = "italic 700 72px 'Cormorant Garamond', Georgia, serif";
  ctx.fillStyle = "#fffaf0";
  ctx.fillText(book.spineTitle, 0, 6);
  ctx.restore();

  ctx.font = "600 28px 'Quicksand', sans-serif";
  ctx.fillStyle = "rgba(255,248,236,0.78)";
  ctx.fillText(book.volume || "", 128, 840);

  return finalizeTexture(canvas);
}

/** Màng loa lỗ tròn trên máy phát DVD */
export function createSpeakerGrilleTexture() {
  const { canvas, ctx } = makeCanvas(256, 96);
  ctx.fillStyle = "#a3988e";
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = "#362f2d";
  for (let y = 12; y < 88; y += 14) {
    for (let x = 14; x < 246; x += 14) {
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(canvas);
}

/** Ấm trà chấm bi đỏ kem */
export function createTeapotTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = "#bd5143";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#f9ede0";
  for (let y = 16; y < 256; y += 36) {
    for (let x = ((y / 36) % 2) * 18; x < 256; x += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 6.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(canvas);
}

/** Hộp bắp rang sọc đỏ kem */
export function createPopcornTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#c9463c" : "#f7efe0";
    ctx.fillRect(i * 32, 0, 32, 256);
  }
  ctx.fillStyle = "#f8eed9";
  ctx.fillRect(58, 92, 140, 68);
  ctx.strokeStyle = "#b83b32";
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 98, 128, 56);
  ctx.fillStyle = "#b83b32";
  ctx.font = "700 22px 'Quicksand', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("POPCORN", 128, 134);
  return finalizeTexture(canvas);
}

/** Bìa vở đen chấm trắng vintage */
export function createNotebookTexture() {
  const { canvas, ctx } = makeCanvas(256, 320);
  ctx.fillStyle = "#262326";
  ctx.fillRect(0, 0, 256, 320);
  ctx.fillStyle = "rgba(255,250,242,0.75)";
  for (let i = 0; i < 420; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 320, 1 + Math.random() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#faf4e8";
  ctx.fillRect(46, 86, 164, 118);
  ctx.strokeStyle = "#3a3538";
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 92, 152, 106);
  ctx.strokeStyle = "#8a7f74";
  ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    ctx.moveTo(74, 126 + r * 24);
    ctx.lineTo(182, 126 + r * 24);
    ctx.stroke();
  }
  return finalizeTexture(canvas);
}

/** Tấm thư tình "OUR MOVIE NIGHTS" nằm trên bàn */
export function createLoveNoteTexture(noteCard) {
  const { canvas, ctx } = makeCanvas(512, 384);
  ctx.fillStyle = "#faf5e9";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = "rgba(182, 156, 124, 0.45)";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 348);

  ctx.fillStyle = "#8b6d5c";
  ctx.font = "700 22px 'Quicksand', sans-serif";
  ctx.fillText(noteCard.eyebrow || "GỬI CẨM NHUNG", 42, 62);

  ctx.fillStyle = "#332620";
  ctx.font = "italic 500 28px 'Cormorant Garamond', Georgia, serif";
  const words = (noteCard.body || "").split(" ");
  let line = "";
  let y = 116;
  for (let i = 0; i < words.length; i++) {
    const test = `${line}${words[i]} `;
    if (ctx.measureText(test).width > 426) {
      ctx.fillText(line, 42, y);
      line = `${words[i]} `;
      y += 38;
      if (y > 286) break;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 42, y);

  ctx.font = "italic 700 30px 'Cormorant Garamond', Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText(noteCard.signature || "— Khoa Văn", 464, 336);
  return finalizeTexture(canvas);
}

/** Vé xem phim cổ điển */
export function createTicketTexture() {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = "#e6d8c0";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#8c5c4c";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 108);
  ctx.fillStyle = "#8c4a42";
  ctx.font = "700 24px 'Quicksand', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ADMIT ONE", 128, 56);
  ctx.font = "italic 600 20px 'Cormorant Garamond', serif";
  ctx.fillText("Cinema Memory Night", 128, 92);
  return finalizeTexture(canvas);
}

/** Đĩa bánh quy hoa vintage */
export function createCookiePlateTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = "#f9f4e9";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#d99ea5";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#8fa88b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 128, 98, 0, Math.PI * 2);
  ctx.stroke();
  return finalizeTexture(canvas);
}

/** Bánh quy phủ kem tim nhỏ */
export function createCookieTopTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = "#f5d7de";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#c99666";
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.fillStyle = "#c85b74";
  ctx.font = "700 34px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("♡ ✦", 64, 66);
  return finalizeTexture(canvas);
}

/** Màn hình ánh sáng tỏa nhẹ (dùng cho nến, đèn fairy lights) */
export function createGlowSpriteTexture(colorInner = "#fff6cf", colorOuter = "rgba(255,180,82,0)") {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, colorInner);
  g.addColorStop(0.4, "rgba(255, 200, 110, 0.45)");
  g.addColorStop(1, colorOuter);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(canvas);
}

/** Cánh hoa rơi: texture độ phân giải cao, mép cong mềm và có gân nhẹ. */
export function createPetalTexture(color = "#d65d6e") {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.imageSmoothingEnabled = true;

  const petalPath = new Path2D();
  petalPath.moveTo(128, 12);
  petalPath.bezierCurveTo(214, 26, 242, 105, 128, 244);
  petalPath.bezierCurveTo(14, 105, 42, 26, 128, 12);
  petalPath.closePath();

  // Gradient sáng ở tâm, đậm nhẹ ở viền để cánh hoa có cảm giác mềm và có khối.
  const fill = ctx.createLinearGradient(42, 24, 214, 236);
  fill.addColorStop(0, "rgba(255,255,255,0.52)");
  fill.addColorStop(0.2, color);
  fill.addColorStop(0.72, color);
  fill.addColorStop(1, "rgba(116,38,58,0.88)");
  ctx.fillStyle = fill;
  ctx.fill(petalPath);

  ctx.save();
  ctx.clip(petalPath);
  const centerGlow = ctx.createRadialGradient(116, 86, 5, 128, 112, 138);
  centerGlow.addColorStop(0, "rgba(255,246,239,0.38)");
  centerGlow.addColorStop(0.58, "rgba(255,224,226,0.09)");
  centerGlow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, 256, 256);

  // Gân giữa và vài gân phụ rất mảnh, độ tương phản thấp.
  ctx.strokeStyle = "rgba(255,245,242,0.30)";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(128, 26);
  ctx.bezierCurveTo(127, 92, 131, 166, 128, 232);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,240,238,0.16)";
  ctx.lineWidth = 1.25;
  for (let i = 0; i < 4; i++) {
    const y = 76 + i * 28;
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(92, y - 12, 69, y + 18);
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(164, y - 12, 187, y + 18);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = "rgba(255,245,241,0.28)";
  ctx.lineWidth = 2;
  ctx.stroke(petalPath);
  return finalizeTexture(canvas);
}

/** Màn hình DVD động vẽ lên Canvas (boot logo / slideshow / timecode) */
export function paintDvdScreenCanvas(ctx, w, h, state, videoItem) {
  ctx.clearRect(0, 0, w, h);
  if (!state.isScreenOn) {
    ctx.fillStyle = "#08090c";
    ctx.fillRect(0, 0, w, h);
    return;
  }

  if (!state.isDiscInserted) {
    const idleGrad = ctx.createLinearGradient(0, 0, 0, h);
    idleGrad.addColorStop(0, "#191c24");
    idleGrad.addColorStop(1, "#0d0f14");
    ctx.fillStyle = idleGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,244,225,0.28)";
    ctx.font = "600 22px 'Quicksand', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("NO DISC — CLICK PLAY", w / 2, h / 2 + 8);
    return;
  }

  if (state.isLoadingDisc) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1d4c9c");
    bg.addColorStop(1, "#0b1f47");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.font = "italic 800 84px 'Quicksand', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DVD", w / 2, h / 2 - 4);
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = "600 24px 'Quicksand', sans-serif";
    ctx.fillText("Loading memories...", w / 2, h / 2 + 52);
    return;
  }

  // Slideshow romantic động nếu không có file MP4
  const pal = videoItem?.palette || ["#2d1d24", "#9e5768", "#f3be9a"];
  const sceneCanvas = drawRomanticSceneCanvas(videoItem?.theme || "cityNight", pal, 512);
  ctx.drawImage(sceneCanvas, 0, 0, w, h);

  // Ánh sáng ấm nhấp nháy nhẹ trên màn
  const pulse = 0.08 + Math.sin(state.elapsed * 1.4) * 0.04;
  ctx.fillStyle = `rgba(255, 224, 180, ${pulse})`;
  ctx.fillRect(0, 0, w, h);

  // Lớp tối nhẹ để chữ rõ nét
  const ov = ctx.createLinearGradient(0, h * 0.45, 0, h);
  ov.addColorStop(0, "rgba(0,0,0,0)");
  ov.addColorStop(1, "rgba(18,10,14,0.72)");
  ctx.fillStyle = ov;
  ctx.fillRect(0, 0, w, h);

  // Tiêu đề & lời nhắn
  ctx.fillStyle = "#fff7ea";
  ctx.textAlign = "center";
  ctx.font = "italic 700 34px 'Cormorant Garamond', Georgia, serif";
  ctx.fillText(videoItem?.title || "Memories", w / 2, h * 0.66);

  ctx.font = "500 21px 'Quicksand', sans-serif";
  ctx.fillStyle = "rgba(255,244,228,0.92)";
  const words = (videoItem?.caption || "").split(" ");
  let line = "";
  let ly = h * 0.78;
  for (let i = 0; i < words.length; i++) {
    const t = `${line}${words[i]} `;
    if (ctx.measureText(t).width > w - 80) {
      ctx.fillText(line.trim(), w / 2, ly);
      line = `${words[i]} `;
      ly += 28;
    } else {
      line = t;
    }
  }
  if (line) ctx.fillText(line.trim(), w / 2, ly);

  // Biểu tượng Pause nếu đang tạm dừng
  if (!state.isPlayingVideo) {
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff8ee";
    ctx.font = "700 28px 'Quicksand', sans-serif";
    ctx.fillText("PAUSED", w / 2, h / 2 + 8);
  }

  // Timecode góc phải dưới đúng style video
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.fillRect(w - 134, h - 42, 118, 28);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "right";
  ctx.font = "500 18px 'JetBrains Mono', monospace";
  ctx.fillText(state.timecode || "00:00:00", w - 26, h - 22);
}
