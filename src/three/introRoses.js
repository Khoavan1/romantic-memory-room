import * as THREE from "three";

const ROSE_PALETTES = [
  { deep: "#711323", mid: "#b8293d", light: "#e35d70", rim: "#ffc0c9" },
  { deep: "#851d30", mid: "#cc3e56", light: "#ed7f93", rim: "#ffd4dc" },
  { deep: "#9d4057", mid: "#d46e87", light: "#f2a9ba", rim: "#ffe5ec" },
  { deep: "#b95f76", mid: "#e69bb0", light: "#f9ccd7", rim: "#fff1f4" },
  { deep: "#ab805e", mid: "#d9b99c", light: "#f2e2d2", rim: "#fff9f1" },
  { deep: "#bca085", mid: "#e6d6c3", light: "#f7efe6", rim: "#fffdf9" },
];

/**
 * Vẽ 1 chiếc lá xanh xám hai tông màu kèm gân giữa sáng lấp ló phía sau bông hồng
 */
function drawLeaf(ctx, cx, cy, angle, w, h, dist) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.translate(0, -dist);

  // Nửa lá trái (màu đậm)
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-w * 0.65, -h * 0.25, -w * 0.52, -h * 0.75, 0, -h);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fillStyle = "#4f6f4c";
  ctx.fill();

  // Nửa lá phải (màu sáng)
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.bezierCurveTo(w * 0.52, -h * 0.75, w * 0.65, -h * 0.25, 0, 0);
  ctx.lineTo(0, -h);
  ctx.closePath();
  ctx.fillStyle = "#73976b";
  ctx.fill();

  // Đường gân giữa mảnh
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.04);
  ctx.lineTo(0, -h * 0.92);
  ctx.strokeStyle = "rgba(235, 245, 224, 0.59)";
  ctx.lineWidth = Math.max(2, ctx.canvas.width * 0.006);
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.restore();
}

/**
 * Vẽ 1 cánh hoa hồng 2D phong cách minh họa cắt lớp có viền sáng cong & gân mảnh
 */
function drawPetal(ctx, cx, cy, angle, w, h, dist, colBase, colTip, colRim, size) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.translate(0, -dist);

  const tracePetal = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-w * 0.58, -h * 0.18, -w * 0.64, -h * 0.86, -w * 0.16, -h * 0.97);
    ctx.bezierCurveTo(-w * 0.03, -h * 1.02, w * 0.03, -h * 1.02, w * 0.16, -h * 0.97);
    ctx.bezierCurveTo(w * 0.64, -h * 0.86, w * 0.58, -h * 0.18, 0, 0);
    ctx.closePath();
  };

  // Bóng đổ mềm tách từng lớp cánh hoa
  ctx.save();
  tracePetal();
  ctx.shadowColor = "rgba(28, 8, 14, 0.30)";
  ctx.shadowBlur = Math.max(5, size * 0.022);
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = colBase;
  ctx.fill();
  ctx.restore();

  // Clip theo viền cánh để tô màu tỏa tròn, viền sáng và gân mảnh nằm gọn bên trong
  ctx.save();
  tracePetal();
  ctx.clip();

  const grad = ctx.createRadialGradient(0, -h * 0.05, h * 0.13, 0, -h * 0.05, h * 1.28);
  grad.addColorStop(0.0, colBase);
  grad.addColorStop(1.0, colTip);
  ctx.fillStyle = grad;
  ctx.fillRect(-w, -h * 1.2, w * 2, h * 1.4);

  // Vệt sáng cong sắc nét dọc mép trên cánh hoa
  ctx.beginPath();
  ctx.moveTo(-w * 0.44, -h * 0.72);
  ctx.bezierCurveTo(-w * 0.26, -h * 0.95, w * 0.26, -h * 0.95, w * 0.44, -h * 0.72);
  ctx.strokeStyle = colRim;
  ctx.globalAlpha = 0.69;
  ctx.lineWidth = Math.max(2, size * 0.008);
  ctx.lineCap = "round";
  ctx.stroke();

  // 4 sợi gân mảnh tỏa nhẹ từ gốc cánh
  const veinKeys = [-0.22, -0.08, 0.08, 0.22];
  ctx.strokeStyle = colBase;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = Math.max(1, size * 0.003);
  veinKeys.forEach((k) => {
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.05);
    ctx.bezierCurveTo(w * k * 0.6, -h * 0.35, w * k * 1.2, -h * 0.68, w * k * 1.05, -h * 0.86);
    ctx.stroke();
  });

  ctx.restore();
  ctx.restore();
}

/**
 * Tạo texture 1 bông hoa hồng 2D đồng tâm 4 tầng + tâm xoáy ốc trắng hồng (512×512)
 */
function createRose2DTexture(palette, leafSeed = 0) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const cx = size / 2;
  const cy = size / 2;

  const cDeep = new THREE.Color(palette.deep);
  const cMid = new THREE.Color(palette.mid);
  const cLight = new THREE.Color(palette.light);
  const cRim = new THREE.Color(palette.rim);

  const mixHex = (a, b, t) => "#" + a.clone().lerp(b, t).getHexString();

  // 1. Ba chiếc lá xanh xám phía sau bông hoa
  drawLeaf(ctx, cx, cy, 0.4 + leafSeed, size * 0.22, size * 0.30, size * 0.18);
  drawLeaf(ctx, cx, cy, 2.45 + leafSeed, size * 0.22 * 0.9, size * 0.30 * 0.9, size * 0.18);
  drawLeaf(ctx, cx, cy, 4.6 + leafSeed, size * 0.22 * 0.85, size * 0.30 * 0.85, size * 0.18);

  // 2. Bốn tầng cánh hoa đồng tâm (ngoài -> trong) đúng tỉ lệ mẫu
  const tiers = [
    { count: 6, w: 0.32, h: 0.27, dist: 0.10, base: mixHex(cMid, cDeep, 0.15), tip: palette.light, rim: palette.rim, offset: 0.12 },
    { count: 5, w: 0.25, h: 0.22, dist: 0.075, base: mixHex(cMid, cDeep, 0.35), tip: mixHex(cLight, cMid, 0.25), rim: palette.rim, offset: 0.65 },
    { count: 5, w: 0.19, h: 0.17, dist: 0.048, base: mixHex(cDeep, cMid, 0.40), tip: mixHex(cMid, cLight, 0.35), rim: palette.rim, offset: 1.15 },
    { count: 4, w: 0.13, h: 0.12, dist: 0.025, base: palette.deep, tip: palette.mid, rim: mixHex(cLight, cRim, 0.5), offset: 1.72 },
  ];

  tiers.forEach((tier) => {
    for (let i = 0; i < tier.count; i++) {
      const ang =
        tier.offset +
        (i / tier.count) * Math.PI * 2 +
        Math.sin(i * 2.1 + tier.offset) * 0.08;
      drawPetal(
        ctx,
        cx,
        cy,
        ang,
        size * tier.w,
        size * tier.h,
        size * tier.dist,
        tier.base,
        tier.tip,
        tier.rim,
        size
      );
    }
  });

  // 3. Tâm nụ xoắn ốc nhỏ đặc trưng ở giữa bông hoa
  const r0 = size * 0.068;
  ctx.beginPath();
  ctx.arc(cx, cy, r0, 0, Math.PI * 2);
  ctx.fillStyle = palette.deep;
  ctx.fill();

  const swirls = [
    { r: 0.056, a0: 20, a1: 205, col: palette.light },
    { r: 0.040, a0: 150, a1: 345, col: palette.rim },
    { r: 0.024, a0: 260, a1: 460, col: palette.light },
    { r: 0.011, a0: 50, a1: 240, col: palette.rim },
  ];
  ctx.save();
  ctx.globalAlpha = 0.88;
  ctx.lineWidth = Math.max(2, size * 0.011);
  ctx.lineCap = "round";
  swirls.forEach((s) => {
    ctx.beginPath();
    ctx.arc(cx, cy, size * s.r, (s.a0 * Math.PI) / 180, (s.a1 * Math.PI) / 180);
    ctx.strokeStyle = s.col;
    ctx.stroke();
  });
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tạo cụm hoa baby trắng kem có cành mảnh điểm phía trên bó hoa hồng
 */
function createBabysBreathTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const cx = size / 2;
  const cy = size / 2;

  const florets = [
    { dx: -55, dy: -45 },
    { dx: 58, dy: -32 },
    { dx: -15, dy: -72 },
    { dx: 35, dy: 42 },
    { dx: -48, dy: 30 },
  ];

  // Cành xanh xám mảnh
  ctx.strokeStyle = "rgba(122, 152, 114, 0.82)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  florets.forEach((f) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 50);
    ctx.lineTo(cx + f.dx, cy + f.dy);
    ctx.stroke();
  });

  // 5 cánh trắng kem + nhụy vàng ấm
  florets.forEach((f) => {
    const fx = cx + f.dx;
    const fy = cy + f.dy;
    ctx.fillStyle = "rgba(255, 250, 242, 0.96)";
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 10, fy + Math.sin(a) * 10, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f2d184";
    ctx.beginPath();
    ctx.arc(fx, fy, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tạo tấm nền hồng rượu chuyển sắc mềm phía sau bó hoa hồng
 */
function createBackdropVeilTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.05,
    size * 0.5,
    size * 0.5,
    size * 0.68
  );
  grad.addColorStop(0.0, "#692a38");
  grad.addColorStop(0.55, "#461824");
  grad.addColorStop(1.0, "#2c0f18");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tạo cụm bó hoa hồng 2D (tầng cánh đồng tâm + gân mảnh + tâm xoáy ốc + hoa baby phủ trên)
 * phủ kín màn hình mở đầu, giữ nguyên toàn bộ API cũ cho MemoryRoomEngine.js.
 */
export function createIntroRoseField() {
  const group = new THREE.Group();
  group.name = "IntroRoseField";
  group.visible = false;

  // Đặt bó hoa vuông góc trực diện tầm ngắm camera ban đầu
  group.position.set(0, 2.22, 4.35);
  group.rotation.x = -0.183;

  const veilTex = createBackdropVeilTexture();
  const veilGeo = new THREE.PlaneGeometry(11.5, 6.8);
  const veilMat = new THREE.MeshBasicMaterial({
    map: veilTex,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    toneMapped: false,
    fog: false,
  });
  const veilMesh = new THREE.Mesh(veilGeo, veilMat);
  veilMesh.position.set(0, 0, -0.55);
  veilMesh.renderOrder = 10;
  group.add(veilMesh);

  // 6 bộ texture & material hoa hồng 2D (toneMapped: false giữ đúng màu tươi như bản mẫu)
  const roseTextures = ROSE_PALETTES.map((pal, idx) => createRose2DTexture(pal, idx * 0.9));
  const roseGeo = new THREE.PlaneGeometry(1.38, 1.38);
  const materials = roseTextures.map(
    (tex) =>
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        toneMapped: false,
        fog: false,
      })
  );

  // Hoa baby trắng kem nổi ở lớp trên cùng giữa các bông hồng
  const babyTex = createBabysBreathTexture();
  const babyGeo = new THREE.PlaneGeometry(0.92, 0.92);
  const babyMat = new THREE.MeshBasicMaterial({
    map: babyTex,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    toneMapped: false,
    fog: false,
  });

  // Lưới lục giác đúng mật độ mẫu, phủ kín cả màn hình 16:9 và 21:9
  const roses = [];
  const dx = 0.65;
  const dy = 0.52;
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const placements = [];
  for (let row = -4; row <= 4; row++) {
    for (let col = -5; col <= 5; col++) {
      const jitterX = (rand() - 0.5) * 0.15;
      const jitterY = (rand() - 0.5) * 0.11;
      const x = col * dx + (Math.abs(row) % 2 === 1 ? dx * 0.5 : 0) + jitterX;
      const y = row * dy + jitterY;
      if (Math.abs(x) > 3.35 || Math.abs(y) > 1.85) continue;

      const distNorm = Math.hypot(x / 2.26, y / 1.27);
      const palIdx = Math.floor(rand() * ROSE_PALETTES.length);
      const baseScale = 0.72 + rand() * 0.24;
      const zOff = (rand() - 0.5) * 0.16;
      const baseRotZ = rand() * Math.PI * 2;

      placements.push({
        isBaby: false,
        x,
        y,
        zOff,
        baseScale,
        baseRotZ,
        palIdx,
        distNorm,
        swayPhase: rand() * Math.PI * 2,
        swaySpeed: 0.55 + rand() * 0.45,
      });
    }
  }

  // Sắp xếp hoa hồng theo thứ tự ngẫu nhiên trước-sau để chồng lớp tự nhiên như bản mẫu
  placements.sort((a, b) => a.zOff - b.zOff);

  // Thêm 14 cụm hoa baby trắng nổi hẳn ở phía trước bó hoa hồng
  for (let i = 0; i < 14; i++) {
    const x = (rand() - 0.5) * 3.9;
    const y = (rand() - 0.5) * 2.15;
    const distNorm = Math.hypot(x / 2.26, y / 1.27);
    placements.push({
      isBaby: true,
      x,
      y,
      zOff: 0.14 + rand() * 0.10,
      baseScale: 0.52 + rand() * 0.24,
      baseRotZ: rand() * Math.PI * 2,
      distNorm,
      swayPhase: rand() * Math.PI * 2,
      swaySpeed: 0.65 + rand() * 0.45,
    });
  }

  placements.forEach((p, idx) => {
    const mesh = new THREE.Mesh(
      p.isBaby ? babyGeo : roseGeo,
      p.isBaby ? babyMat : materials[p.palIdx]
    );
    mesh.position.set(p.x, p.y, p.zOff);
    mesh.rotation.set(0, 0, p.baseRotZ);
    mesh.scale.setScalar(0.001);
    mesh.renderOrder = (p.isBaby ? 200 : 20) + idx;

    const angle = Math.atan2(p.y, p.x);
    mesh.userData = {
      baseX: p.x,
      baseY: p.y,
      baseZ: p.zOff,
      baseScale: p.baseScale,
      baseRotZ: p.baseRotZ,
      swayPhase: p.swayPhase,
      swaySpeed: p.swaySpeed,
      delay: Math.min(0.75, p.distNorm * 0.45),
      outDirX: Math.cos(angle) * (0.9 + p.distNorm * 0.45),
      outDirY: Math.sin(angle) * (0.75 + p.distNorm * 0.35),
    };

    group.add(mesh);
    roses.push(mesh);
  });

  return {
    group,
    roses,
    materials,
    setFading() {
      // Hoa 2D dùng transparent + depthWrite: false nên không cần đổi material khi mờ dần
    },
    setOpacity(alpha) {
      const clamped = Math.max(0, Math.min(1, alpha));
      veilMat.opacity = clamped;
      babyMat.opacity = clamped;
      materials.forEach((m) => {
        m.opacity = clamped;
      });
    },
    reset() {
      this.setOpacity(1);
      roses.forEach((r) => {
        r.position.set(r.userData.baseX, r.userData.baseY, r.userData.baseZ);
        r.rotation.set(0, 0, r.userData.baseRotZ);
        r.scale.setScalar(0.001);
      });
    },
    dispose() {
      roseGeo.dispose();
      babyGeo.dispose();
      veilGeo.dispose();
      roseTextures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      babyTex.dispose();
      babyMat.dispose();
      veilTex.dispose();
      veilMat.dispose();
    },
  };
}
