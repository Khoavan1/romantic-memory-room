import * as THREE from "three";
import gsap from "gsap";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  createBookSpineTexture,
  createCDDiscTexture,
  createCeramicTileTextures,
  createCountertopTexture,
  createGlowSpriteTexture,
  createLoveNoteTexture,
  createNotebookTexture,
  createPetalTexture,
  createSpeakerGrilleTexture,
  createTicketTexture,
  drawRomanticSceneCanvas,
  loadImageOrFallback,
  paintDvdScreenCanvas,
} from "./textures.js";
import { createIntroRoseField } from "./introRoses.js";

const CAMERA_PRESETS = {
  overview: { pos: [0, 3.05, 5.45], target: [0, 0.92, -0.82] },
  dvd: { pos: [0, 1.48, 1.38], target: [0, 0.88, -0.85] },
  note: { pos: [-1.18, 1.56, 2.38], target: [-1.22, 0.05, 1.24] },
  frame: { pos: [0.46, 1.32, 1.05], target: [1.18, 0.72, -0.78] },
  cake: { pos: [1.62, 1.36, 2.02], target: [2.26, 0.44, 0.42] },
  books: { pos: [-0.22, 1.38, 1.52], target: [-1.32, 0.62, -0.45] },
  cookies: { pos: [1.46, 1.35, 2.48], target: [1.85, 0.14, 1.18] },
};

const HOVER_LABELS = {
  dvd: "Máy phát DVD / Laptop cổ điển (Zoom & Phát)",
  cdCase: "Hộp đĩa CD kỷ niệm (Bỏ đĩa / Lấy đĩa)",
  photoFrame: "Khung ảnh kỷ niệm (Phóng to)",
  cake: "Bánh kem dâu tây (Chạm để thắp nến ước)",
  candle: "Nến thơm (Chạm để gửi lời chúc)",
  loveNote: "Thư tình OUR MOVIE NIGHTS (Đọc)",
  teapot: "Bộ ấm chén trà (Chạm để xem lời nhắn)",
  teacup: "Tách trà ấm",
  popcorn: "Tô bắp rang bơ",
  notebook: "Sổ ghi chú nhỏ",
  plant: "Chậu cây xanh",
  vase: "Bình hoa hồng phấn (Chạm để ngắm hoa)",
  cookies: "Đĩa bánh donut ngọt",
  handheld: "Máy chơi game Game Boy",
};

function formatTimecode(sec) {
  const sTotal = Math.max(0, Math.floor(sec));
  const h = String(Math.floor(sTotal / 3600)).padStart(2, "0");
  const m = String(Math.floor((sTotal % 3600) / 60)).padStart(2, "0");
  const s = String(sTotal % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export class MemoryRoomEngine {
  constructor(container, config, callbacks = {}) {
    this.container = container;
    this.config = config;
    this.cb = callbacks;

    this.disposed = false;
    this.gltfLoader = new GLTFLoader();
    // Loader riêng cho ảnh thật trong các khung tranh. Gán map trực tiếp khi tải xong
    // để tránh giữ lại texture minh họa Canvas trong trường hợp texture cũ không refresh.
    this.photoTextureLoader = new THREE.TextureLoader();
    this.modalOpen = false;
    this.introActive = true;
    this.activeZoom = "overview";

    // Trạng thái DVD & CD
    this.isDiscInserted = false;
    this.isDiscAnimating = false;
    this.isLoadingDisc = false;
    this.isScreenOn = true;
    this.isPlayingVideo = false;
    this.currentVideoIndex = 0;
    this.dvdElapsed = 0;
    this.lastScreenPaint = 0;
    this.dvdMuted = false;

    // Tham chiếu đối tượng động
    this.interactables = [];
    this.bookMeshes = [];
    this.bulbSprites = [];
    this.steamPuffs = [];
    this.petals = [];
    this.sparkles = [];
    this.hoveredId = null;

    // Chuột parallax
    this.pointer = new THREE.Vector2(0, 0);
    this.parallax = { x: 0, y: 0 };
    this.targetParallax = { x: 0, y: 0 };
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();

    // Camera tween targets
    this.baseCamPos = new THREE.Vector3(...CAMERA_PRESETS.overview.pos);
    this.camTarget = new THREE.Vector3(...CAMERA_PRESETS.overview.target);

    this._initScene();
    this._buildRoomShell();
    this._buildFairyLights();
    this._buildWallPolaroids();
    this._buildCountertop();
    this._buildDvdPlayer();
    this._buildCdCaseAndDisc();
    this._buildBookshelfOnDesk();
    this._buildLeftProps();
    this._buildRightProps();
    this._buildPetalsAndDust();
    this._buildIntroRoses();

    this._bindEvents();
    this._emitDvdState();

    this.rafId = requestAnimationFrame(this._animate);
  }

  _loadPhotoIntoMaterial(material, url, frameWidth, frameHeight, fit = "contain") {
    if (!url || !material) return;

    this.photoTextureLoader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(
          8,
          this.renderer?.capabilities?.getMaxAnisotropy?.() || 1
        );
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;

        // CONTAIN giữ trọn ảnh cho Polaroid/khung kỷ niệm.
        // COVER dùng riêng cho bìa DVD: phủ kín mặt bìa, giữ tỷ lệ và crop cân đối.
        const source = texture.image;
        const imageWidth = source?.naturalWidth || source?.videoWidth || source?.width || 1;
        const imageHeight = source?.naturalHeight || source?.videoHeight || source?.height || 1;
        const canvasWidth = 1024;
        const canvasHeight = Math.max(256, Math.round(canvasWidth * frameHeight / frameWidth));
        const canvas = document.createElement("canvas");
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.fillStyle = "#f6f0e5";
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        const scale = fit === "cover"
          ? Math.max(canvasWidth / imageWidth, canvasHeight / imageHeight)
          : Math.min(canvasWidth / imageWidth, canvasHeight / imageHeight);
        const drawWidth = imageWidth * scale;
        const drawHeight = imageHeight * scale;
        const drawX = (canvasWidth - drawWidth) / 2;
        const drawY = (canvasHeight - drawHeight) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, canvasWidth, canvasHeight);
        ctx.clip();
        ctx.drawImage(source, drawX, drawY, drawWidth, drawHeight);
        ctx.restore();

        texture.image = canvas;
        texture.repeat.set(1, 1);
        texture.offset.set(0, 0);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.needsUpdate = true;

        material.map = texture;
        material.color.set(0xffffff);
        material.needsUpdate = true;
      },
      undefined,
      (error) => {
        console.error(`[Romantic Memory Room] Không tải được ảnh khung: ${url}`, error);
      }
    );
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#261915");
    this.scene.fog = new THREE.FogExp2("#2c1d18", 0.042);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 45);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.camTarget);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(this.renderer.domElement);

    // Ánh sáng ấm áp phong cách Vintage
    const hemi = new THREE.HemisphereLight("#ffe4be", "#3e2721", 0.92);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight("#ffd9a8", 1.48);
    keyLight.position.set(2.2, 6.2, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const fillLeft = new THREE.PointLight("#ffd6a1", 2.2, 9);
    fillLeft.position.set(-2.4, 2.7, 0.6);
    this.scene.add(fillLeft);

    const fillRight = new THREE.PointLight("#ffcf99", 2.4, 9);
    fillRight.position.set(2.5, 2.6, 0.8);
    this.scene.add(fillRight);

    // Ánh nến nhấp nháy cạnh máy DVD
    this.candleLight = new THREE.PointLight("#ffad47", 2.8, 4.8, 1.8);
    this.candleLight.position.set(0.86, 0.34, 0.04);
    this.scene.add(this.candleLight);

    // Ánh sáng hắt từ màn hình DVD
    this.screenBounceLight = new THREE.PointLight("#ffdfb8", 0.0, 2.8, 1.8);
    this.screenBounceLight.position.set(0, 0.9, -0.1);
    this.scene.add(this.screenBounceLight);
  }

  _registerInteractable(obj, id, meta = {}) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData.interactId = id;
        child.userData.meta = meta;
        // Lưu root để camera có thể căn khung toàn bộ vật thể, kể cả GLB nhiều mesh.
        child.userData.interactRoot = obj;
        this.interactables.push(child);
      }
    });
  }

  // Tải model GLB, tự căn giữa và scale theo kích thước mong muốn trong căn phòng.
  // Các mesh con được đăng ký tương tác riêng để raycaster vẫn hoạt động như vật thể cũ.
  _loadGLBModel({
    file,
    id,
    position,
    targetHeight,
    targetWidth,
    rotationX = 0,
    rotationY = 0,
    meta = {},
  }) {
    const holder = new THREE.Group();
    holder.position.set(position[0], position[1], position[2]);
    this.scene.add(holder);

    const modelUrl = `${import.meta.env.BASE_URL}assets/models/${file}`;
    this.gltfLoader.load(
      modelUrl,
      (gltf) => {
        const model = gltf.scene || gltf.scenes?.[0];
        if (!model) {
          console.error(`[MemoryRoom] Model không có scene: ${file}`);
          return;
        }

        if (this.disposed) {
          model.traverse((child) => {
            if (!child.isMesh) return;
            child.geometry?.dispose();
            const materials = Array.isArray(child.material) ? child.material : [child.material];
            materials.forEach((material) => {
              if (!material) return;
              Object.values(material).forEach((value) => {
                if (value?.isTexture) value.dispose();
              });
              material.dispose();
            });
          });
          return;
        }

        // Apply orientation before measuring bounds so centering and floor alignment
        // remain correct even for props placed on their side (for example, the Game Boy).
        model.rotation.set(rotationX, rotationY, 0);
        model.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const sourceSize = targetHeight
          ? size.y
          : Math.max(size.x, size.z);
        const targetSize = targetHeight || targetWidth;

        if (!Number.isFinite(sourceSize) || sourceSize <= 0 || !targetSize) {
          console.error(`[MemoryRoom] Không thể tính kích thước model: ${file}`, size);
          return;
        }

        const scale = targetSize / sourceSize;
        model.scale.setScalar(scale);
        // Đặt tâm X/Z vào giữa vị trí và đáy model chạm mặt bàn.
        model.position.set(
          -center.x * scale,
          -bounds.min.y * scale,
          -center.z * scale
        );

        model.traverse((child) => {
          if (!child.isMesh) return;
          child.castShadow = true;
          child.receiveShadow = true;
          child.frustumCulled = true;
        });

        holder.add(model);
        this._registerInteractable(model, id, meta);
      },
      undefined,
      (error) => {
        if (!this.disposed) {
          console.error(`[MemoryRoom] Không tải được model ${file}:`, error);
        }
      }
    );

    return holder;
  }

  _buildRoomShell() {
    const { map, bumpMap } = createCeramicTileTextures();
    const wallMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.015,
      roughness: 0.34,
      metalness: 0.04,
    });

    const wallGeo = new THREE.PlaneGeometry(7.2, 4.2);

    const leftWall = new THREE.Mesh(wallGeo, wallMat);
    leftWall.position.set(-2.5, 2.0, 0);
    leftWall.rotation.y = Math.PI / 4;
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);

    const rightWall = new THREE.Mesh(wallGeo, wallMat);
    rightWall.position.set(2.5, 2.0, 0);
    rightWall.rotation.y = -Math.PI / 4;
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);

    // Tủ bếp treo tường trên cùng hai bên
    const cabMat = new THREE.MeshStandardMaterial({
      color: "#3f494e",
      roughness: 0.62,
      metalness: 0.14,
    });
    const knobMat = new THREE.MeshStandardMaterial({
      color: "#c9a670",
      roughness: 0.35,
      metalness: 0.72,
    });

    const buildCabinet = (x, z, rotY) => {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.05, 0.75), cabMat);
      body.castShadow = true;
      body.receiveShadow = true;
      grp.add(body);

      for (let i = -2; i <= 2; i++) {
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(1.18, 0.84, 0.06),
          new THREE.MeshStandardMaterial({ color: "#4a555b", roughness: 0.58 })
        );
        panel.position.set(i * 1.32, 0, 0.39);
        grp.add(panel);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), knobMat);
        knob.position.set(i * 1.32 + 0.38, -0.22, 0.45);
        grp.add(knob);
      }

      grp.position.set(x, 3.38, z);
      grp.rotation.y = rotY;
      this.scene.add(grp);
    };

    buildCabinet(-2.24, 0.24, Math.PI / 4);
    buildCabinet(2.24, 0.24, -Math.PI / 4);

    // Viền chân tường (backsplash trim) chạy sát mặt bàn
    const trimMat = new THREE.MeshStandardMaterial({ color: "#e5cfb2", roughness: 0.55 });
    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 0.08), trimMat);
    leftTrim.position.set(-2.48, 0.05, 0.02);
    leftTrim.rotation.y = Math.PI / 4;
    this.scene.add(leftTrim);

    const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 0.08), trimMat);
    rightTrim.position.set(2.48, 0.05, 0.02);
    rightTrim.rotation.y = -Math.PI / 4;
    this.scene.add(rightTrim);
  }

  _buildFairyLights() {
    // Dây đèn được tạo thành hai nhịp cong mềm, ôm theo góc tường.
    // Cáp mảnh màu nâu espresso, bóng có đui đồng và thân thủy tinh ấm.
    const wireMat = new THREE.MeshStandardMaterial({
      color: "#38251d",
      roughness: 0.72,
      metalness: 0.08,
    });
    const socketMat = new THREE.MeshStandardMaterial({
      color: "#9a7045",
      metalness: 0.62,
      roughness: 0.34,
    });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: "#fff8e8",
      emissive: "#ffd38a",
      emissiveIntensity: 2.15,
      roughness: 0.18,
      metalness: 0.02,
    });
    const glowTex = createGlowSpriteTexture("#fff8dc", "rgba(255,174,72,0)");

    // Các điểm neo được bố trí đối xứng, tránh góc gãy ở giữa hai mảng tường.
    const curves = [
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-4.22, 2.82, 1.88),
          new THREE.Vector3(-3.55, 2.62, 1.23),
          new THREE.Vector3(-2.65, 2.48, 0.42),
          new THREE.Vector3(-1.55, 2.57, -0.72),
          new THREE.Vector3(-0.58, 2.73, -1.72),
          new THREE.Vector3(0, 2.82, -2.34),
        ],
        false,
        "centripetal",
        0.42
      ),
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 2.82, -2.34),
          new THREE.Vector3(0.58, 2.73, -1.72),
          new THREE.Vector3(1.55, 2.57, -0.72),
          new THREE.Vector3(2.65, 2.48, 0.42),
          new THREE.Vector3(3.55, 2.62, 1.23),
          new THREE.Vector3(4.22, 2.82, 1.88),
        ],
        false,
        "centripetal",
        0.42
      ),
    ];

    curves.forEach((curve, cIdx) => {
      const cable = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 120, 0.011, 10, false),
        wireMat
      );
      cable.castShadow = false;
      cable.receiveShadow = false;
      this.scene.add(cable);

      // 7 bóng mỗi nhịp, lấy theo chiều dài cong để khoảng cách nhìn đều nhau.
      const bulbCount = 8;
      for (let i = 1; i < bulbCount; i++) {
        const u = i / bulbCount;
        const anchor = curve.getPointAt(u);
        const tangent = curve.getTangentAt(u).normalize();
        const drop = 0.078 + (i % 2) * 0.012;
        const bulbPos = anchor.clone().add(new THREE.Vector3(0, -drop, 0));

        // Dây rủ ngắn và đui đồng nhỏ tạo cảm giác bóng được treo thật.
        const stemLength = drop * 0.72;
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.006, 0.006, stemLength, 8),
          wireMat
        );
        stem.position.copy(anchor).lerp(bulbPos, 0.42);
        stem.rotation.z = Math.atan2(tangent.x, Math.max(0.0001, tangent.y)) * 0.08;
        this.scene.add(stem);

        const socket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.018, 0.032, 14),
          socketMat
        );
        socket.position.copy(bulbPos).add(new THREE.Vector3(0, 0.025, 0));
        this.scene.add(socket);

        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.043, 20, 16),
          bulbMat
        );
        bulb.position.copy(bulbPos).add(new THREE.Vector3(0, -0.014, 0));
        bulb.scale.set(0.88, 1.12, 0.88);
        bulb.castShadow = false;
        this.scene.add(bulb);

        const glowMaterial = new THREE.SpriteMaterial({
          map: glowTex,
          color: "#ffe2a4",
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.68,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(glowMaterial);
        sprite.position.copy(bulb.position);
        sprite.scale.set(0.36, 0.36, 1);
        sprite.userData.phase = cIdx * 1.7 + i * 0.58;
        sprite.userData.baseOpacity = 0.58 + (i % 3) * 0.045;
        this.scene.add(sprite);
        this.bulbSprites.push(sprite);
      }
    });
  }

  _buildWallPolaroids() {
    // Giữ nguyên ảnh thật trong 4 khung Polaroid treo tường.
    // Chỉ bỏ phần chữ chú thích hiển thị bên dưới ảnh trong PhotoLightbox.
    // Thứ tự ảnh được giữ như phiên bản V12: selfie photo-14 ở khung trái,
    // tiếp theo là photo-03, photo-04 và photo-05.
    const spots = [
      { pos: [-2.68, 1.72, 0.25], rotY: Math.PI / 4, rotZ: -0.09, idx: 5 },
      { pos: [-1.52, 1.98, -0.92], rotY: Math.PI / 4, rotZ: 0.08, idx: 2 },
      { pos: [1.46, 1.92, -0.98], rotY: -Math.PI / 4, rotZ: -0.07, idx: 3 },
      { pos: [2.56, 1.66, 0.14], rotY: -Math.PI / 4, rotZ: 0.09, idx: 4 },
    ];

    spots.forEach((spot) => {
      const photo = this.config.galleryPhotos[spot.idx] || this.config.galleryPhotos[0];
      const group = new THREE.Group();

      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.68, 0.025),
        new THREE.MeshStandardMaterial({ color: "#fcf7ec", roughness: 0.7 })
      );
      card.castShadow = true;
      group.add(card);

      const pictureMaterial = new THREE.MeshStandardMaterial({
        map: loadImageOrFallback(photo.url, () =>
          drawRomanticSceneCanvas(photo.theme, photo.palette, 256)
        ),
        roughness: 0.45,
      });
      const picture = new THREE.Mesh(
        new THREE.PlaneGeometry(0.47, 0.48),
        pictureMaterial
      );
      picture.position.set(0, 0.055, 0.015);
      group.add(picture);
      this._loadPhotoIntoMaterial(pictureMaterial, photo.url, 0.47, 0.48);

      const tape = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.075, 0.01),
        new THREE.MeshStandardMaterial({
          color: "#ebd8b3",
          transparent: true,
          opacity: 0.8,
          roughness: 0.8,
        })
      );
      tape.position.set(0, 0.34, 0.02);
      tape.rotation.z = 0.06;
      group.add(tape);

      group.position.set(...spot.pos);
      group.rotation.y = spot.rotY;
      group.rotation.z = spot.rotZ;
      this.scene.add(group);
      this._registerInteractable(group, "photoFrame", { photoIndex: spot.idx });
    });
  }

  _buildCountertop() {
    // Tạo mặt bàn chữ L khoét cong mềm phía trước đúng như video
    const shape = new THREE.Shape();
    shape.moveTo(0, 2.48); // góc trong (0, -2.48)
    shape.lineTo(-4.85, -2.37);
    shape.lineTo(-4.85, -3.15);
    shape.lineTo(-2.65, -2.35);
    shape.quadraticCurveTo(0, -1.25, 2.65, -2.35);
    shape.lineTo(4.85, -3.15);
    shape.lineTo(4.85, -2.37);
    shape.closePath();

    const counterGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.03,
    });
    counterGeo.rotateX(-Math.PI / 2);

    const counterMat = new THREE.MeshStandardMaterial({
      map: createCountertopTexture(),
      roughness: 0.42,
      metalness: 0.04,
    });
    const countertop = new THREE.Mesh(counterGeo, counterMat);
    countertop.position.y = -0.25;
    countertop.receiveShadow = true;
    this.scene.add(countertop);

    // Dải cờ vải tam giác pastel treo dưới mép cong phía trước
    const buntingCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.62, -0.14, 2.38),
      new THREE.Vector3(0, -0.14, 1.28),
      new THREE.Vector3(2.62, -0.14, 2.38)
    );
    const flagColors = ["#df9aa8", "#a4c0a0", "#ecd5a7", "#d3a9c8"];
    const flagGeo = new THREE.ConeGeometry(0.11, 0.22, 3);
    flagGeo.rotateX(Math.PI);

    for (let i = 1; i <= 15; i++) {
      const t = i / 16;
      const pt = buntingCurve.getPoint(t);
      const tan = buntingCurve.getTangent(t);
      const flag = new THREE.Mesh(
        flagGeo,
        new THREE.MeshStandardMaterial({
          color: flagColors[i % flagColors.length],
          roughness: 0.78,
        })
      );
      flag.position.set(pt.x, -0.28, pt.z);
      flag.rotation.y = Math.atan2(tan.x, tan.z) + Math.PI / 2;
      this.scene.add(flag);
    }

    // Nền sàn ấm bên dưới bàn
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshStandardMaterial({ color: "#32201b", roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.6;
    this.scene.add(floor);
  }

  _buildDvdPlayer() {
    this.dvdGroup = new THREE.Group();
    this.dvdGroup.position.set(0, 0.0, -0.78);
    this.scene.add(this.dvdGroup);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: "#cfc3b7",
      roughness: 0.42,
      metalness: 0.16,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: "#222024",
      roughness: 0.48,
      metalness: 0.22,
    });
    const btnMat = new THREE.MeshStandardMaterial({
      color: "#6b615d",
      roughness: 0.45,
      metalness: 0.2,
    });

    // Đế máy DVD / laptop
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.16, 1.05), chassisMat);
    base.position.set(0, 0.08, 0.12);
    base.castShadow = true;
    base.receiveShadow = true;
    this.dvdGroup.add(base);

    // Khay đặt đĩa CD tròn có nắp lật
    const trayWell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.03, 32),
      new THREE.MeshStandardMaterial({ color: "#4e4744", roughness: 0.65 })
    );
    trayWell.position.set(-0.2, 0.16, 0.14);
    this.dvdGroup.add(trayWell);

    this.trayLidPivot = new THREE.Group();
    this.trayLidPivot.position.set(-0.2, 0.175, -0.26);
    const trayLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.42, 0.025, 32),
      new THREE.MeshStandardMaterial({ color: "#beb1a5", roughness: 0.4, metalness: 0.18 })
    );
    trayLid.position.set(0, 0, 0.4);
    trayLid.castShadow = true;
    this.trayLidPivot.add(trayLid);
    this.dvdGroup.add(this.trayLidPivot);

    // Đèn LED trạng thái
    this.dvdLedMat = new THREE.MeshStandardMaterial({
      color: "#524946",
      emissive: "#524946",
      emissiveIntensity: 0.3,
      roughness: 0.2,
    });
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.03), this.dvdLedMat);
    led.position.set(0.32, 0.15, 0.65);
    this.dvdGroup.add(led);

    // Các nút bấm nhỏ bên phải đế máy
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.026, 0.07), btnMat);
        b.position.set(0.3 + c * 0.105, 0.17, -0.02 + r * 0.14);
        this.dvdGroup.add(b);
      }
    }

    // Màn hình bật mở phía sau
    const lid = new THREE.Group();
    lid.position.set(0, 0.16, -0.37);
    lid.rotation.x = -0.14;

    const lidBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.02, 0.08), chassisMat);
    lidBack.position.set(0, 0.51, 0);
    lidBack.castShadow = true;
    lid.add(lidBack);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.72, 0.025), darkMat);
    bezel.position.set(0, 0.58, 0.038);
    lid.add(bezel);

    // Canvas màn hình DVD
    this.screenCanvas = document.createElement("canvas");
    this.screenCanvas.width = 640;
    this.screenCanvas.height = 360;
    this.screenCtx = this.screenCanvas.getContext("2d");
    this.screenCanvasTex = new THREE.CanvasTexture(this.screenCanvas);
    this.screenCanvasTex.colorSpace = THREE.SRGBColorSpace;

    // Phần tử video ẩn nếu người dùng gắn file MP4 thật
    this.videoEl = document.createElement("video");
    this.videoEl.crossOrigin = "anonymous";
    this.videoEl.playsInline = true;
    this.videoEl.loop = true;
    this.videoEl.preload = "auto";
    // Video kỷ niệm có âm thanh AAC; chỉ tắt tiếng khi người dùng chủ động mute.
    this.videoEl.muted = this.dvdMuted;
    this.videoEl.volume = 0.9;
    this.videoTex = new THREE.VideoTexture(this.videoEl);
    this.videoTex.colorSpace = THREE.SRGBColorSpace;

    this.screenMat = new THREE.MeshBasicMaterial({ map: this.screenCanvasTex });
    this.screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.63), this.screenMat);
    this.screenMesh.position.set(0, 0.58, 0.056);
    lid.add(this.screenMesh);

    // Hai loa perforated grilles bên dưới màn hình
    const speakerMat = new THREE.MeshStandardMaterial({
      map: createSpeakerGrilleTexture(),
      roughness: 0.6,
    });
    const spL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.02), speakerMat);
    spL.position.set(-0.36, 0.12, 0.045);
    lid.add(spL);
    const spR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.02), speakerMat);
    spR.position.set(0.36, 0.12, 0.045);
    lid.add(spR);

    this.dvdGroup.add(lid);
    this._registerInteractable(this.dvdGroup, "dvd");
    this._paintDvdNow();
  }

  _buildCdCaseAndDisc() {
    this.cdCaseGroup = new THREE.Group();
    this.cdCaseGroup.position.set(0, 0.02, 0.62);
    this.scene.add(this.cdCaseGroup);

    const plasticMat = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
    });

    // Vỏ hộp CD mở đôi
    const leftShell = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.035, 0.8), plasticMat);
    leftShell.position.set(-0.43, 0.018, 0);
    leftShell.receiveShadow = true;
    this.cdCaseGroup.add(leftShell);

    const coverPhoto = this.config.galleryPhotos[0];
    const coverTex = loadImageOrFallback(coverPhoto.url, () =>
      drawRomanticSceneCanvas(coverPhoto.theme, coverPhoto.palette, 512)
    );
    const coverArtMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.42 });
    const coverArt = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.72), coverArtMat);
    coverArt.rotation.x = -Math.PI / 2;
    coverArt.position.set(-0.43, 0.04, 0);
    this.cdCaseGroup.add(coverArt);
    this._loadPhotoIntoMaterial(coverArtMat, coverPhoto.url, 0.76, 0.72, "cover");

    const rightShell = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.035, 0.8), plasticMat);
    rightShell.position.set(0.43, 0.018, 0);
    this.cdCaseGroup.add(rightShell);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 0.045, 20),
      new THREE.MeshStandardMaterial({ color: "#e8e3dc", roughness: 0.4 })
    );
    hub.position.set(0.43, 0.038, 0);
    this.cdCaseGroup.add(hub);

    // Chiếc đĩa CD thật sẽ bay vào khay DVD
    const cdTex = createCDDiscTexture(coverPhoto.url, coverPhoto.palette, coverPhoto.theme);
    this.cdDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 0.016, 40),
      new THREE.MeshStandardMaterial({
        map: cdTex,
        roughness: 0.16,
        metalness: 0.65,
      })
    );
    this.discRestPos = new THREE.Vector3(0.43, 0.062, 0.62);
    this.discTrayPos = new THREE.Vector3(-0.2, 0.21, -0.64);
    this.cdDisc.position.copy(this.discRestPos);
    this.cdDisc.castShadow = true;
    this.scene.add(this.cdDisc);

    this._registerInteractable(this.cdCaseGroup, "cdCase");
    this._registerInteractable(this.cdDisc, "cdCase");
  }

  _buildBookshelfOnDesk() {
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(-1.38, 0.0, -0.58);
    shelfGroup.rotation.y = Math.PI / 4;
    this.scene.add(shelfGroup);

    const pageMat = new THREE.MeshStandardMaterial({ color: "#f3ecdc", roughness: 0.88 });
    this.config.books.forEach((book, idx) => {
      const h = [1.08, 1.04, 1.0, 1.06][idx % 4];
      const bookGrp = new THREE.Group();
      const spineTex = createBookSpineTexture(book);
      const sideMat = new THREE.MeshStandardMaterial({ color: book.color, roughness: 0.72 });
      const spineMat = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.65 });

      // Thứ tự vật liệu Box: +x, -x, +y, -y, +z (gáy hướng ra phòng), -z
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, h, 0.74),
        [sideMat, sideMat, pageMat, pageMat, spineMat, sideMat]
      );
      body.position.y = h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      bookGrp.add(body);

      bookGrp.position.set((idx - 1.5) * 0.265, 0, 0);
      bookGrp.userData.baseY = 0;
      shelfGroup.add(bookGrp);
      this.bookMeshes.push(bookGrp);
      this._registerInteractable(bookGrp, `book_${idx}`, { bookIndex: idx });
    });
  }

  _buildLeftProps() {
    // 1. Chậu cây 3D mới (GLB)
    this._loadGLBModel({
      file: "octopus_plant.glb",
      id: "plant",
      position: [-1.12, 0, 0.18],
      targetHeight: 0.82,
      rotationY: 1.85, // Hướng hai mắt của chậu cây thẳng ra phía camera.
    });

    // 2. Tô bắp rang 3D mới (GLB)
    this._loadGLBModel({
      file: "popcorn_bowl.glb",
      id: "popcorn",
      position: [-2.22, 0, 0.58],
      targetWidth: 0.66,
      rotationY: 0.4,
    });

    // 3. Cuốn vở đen ô ly nằm phẳng
    const nb = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.04, 0.72),
      new THREE.MeshStandardMaterial({ map: createNotebookTexture(), roughness: 0.7 })
    );
    nb.position.set(-1.82, 0.02, 1.12);
    nb.rotation.y = -0.34;
    nb.castShadow = true;
    this.scene.add(nb);
    this._registerInteractable(nb, "notebook");

    // 4. Tấm thư tình "OUR MOVIE NIGHTS"
    const note = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.016, 0.51),
      new THREE.MeshStandardMaterial({
        map: createLoveNoteTexture(this.config.loveNoteCard),
        roughness: 0.78,
      })
    );
    note.position.set(-1.2, 0.018, 1.24);
    note.rotation.y = 0.18;
    note.castShadow = true;
    this.scene.add(note);
    this._registerInteractable(note, "loveNote");

    // 5. Vé xem phim cổ điển trang trí cạnh vở
    const ticket = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.012, 0.19),
      new THREE.MeshStandardMaterial({ map: createTicketTexture(), roughness: 0.8 })
    );
    ticket.position.set(-2.14, 0.014, 1.48);
    ticket.rotation.y = 0.52;
    this.scene.add(ticket);

    // 6. Nến nhỏ ấm cạnh dãy sách
    const miniCandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.06, 0.09, 14),
      new THREE.MeshStandardMaterial({
        color: "#ffe8bd",
        emissive: "#ffb34a",
        emissiveIntensity: 0.7,
        roughness: 0.5,
      })
    );
    miniCandle.position.set(-0.88, 0.045, -0.05);
    this.scene.add(miniCandle);
  }

  _buildRightProps() {
    // 1. Nến thơm 3D mới (GLB), giữ lại ánh sáng và hiệu ứng lửa.
    const candleGrp = this._loadGLBModel({
      file: "scented_candle.glb",
      id: "candle",
      position: [0.86, 0, 0.04],
      targetHeight: 0.37, // Thu nhỏ thêm khoảng 10% so với bản trước.
    });

    this.flameMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.039, 0.115, 12),
      new THREE.MeshBasicMaterial({ color: "#fff4b3" })
    );
    this.flameMesh.position.y = 0.395;
    candleGrp.add(this.flameMesh);

    const haloMat = new THREE.SpriteMaterial({
      map: createGlowSpriteTexture("#fff6c4", "rgba(255,155,40,0)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.candleHalo = new THREE.Sprite(haloMat);
    this.candleHalo.position.y = 0.415;
    this.candleHalo.scale.set(0.60, 0.60, 1);
    candleGrp.add(this.candleHalo);

    // 2. Bó hoa hồng đỏ GLB mới, thay bình hoa dựng bằng hình khối cũ.
    this._loadGLBModel({
      file: "red_rose_bouquet.glb",
      id: "vase",
      position: [0.76, 0, -1.16],
      targetHeight: 0.80, // Tăng kích thước bình hoa khoảng 11% theo yêu cầu.
      rotationY: -0.12,
    });

    // 3. Khung ảnh kỷ niệm gỗ đặt bên phải
    const frameGrp = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: "#9c5933", roughness: 0.52 });
    const outer = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.06, 0.07), woodMat);
    outer.position.y = 0.53;
    outer.castShadow = true;
    frameGrp.add(outer);

    const matBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.88),
      new THREE.MeshStandardMaterial({ color: "#f6ede0", roughness: 0.8 })
    );
    matBoard.position.set(0, 0.53, 0.038);
    frameGrp.add(matBoard);

    // Hoán đổi với Polaroid đầu tiên bên trái: khung gỗ dùng ảnh photo-02.
    const mainPhoto = this.config.galleryPhotos[1] || this.config.galleryPhotos[0];
    const framePicMat = new THREE.MeshStandardMaterial({
      map: loadImageOrFallback(mainPhoto.url, () =>
        drawRomanticSceneCanvas(mainPhoto.theme, mainPhoto.palette, 512)
      ),
      roughness: 0.4,
    });
    const framePic = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.72), framePicMat);
    framePic.position.set(0, 0.53, 0.044);
    frameGrp.add(framePic);
    this._loadPhotoIntoMaterial(framePicMat, mainPhoto.url, 0.56, 0.72);

    frameGrp.position.set(1.22, 0, -0.76);
    frameGrp.rotation.y = -Math.PI / 4;
    frameGrp.rotation.x = -0.1;
    this.scene.add(frameGrp);
    this._registerInteractable(frameGrp, "photoFrame", { photoIndex: 1 });

    // 4-5. Bộ ấm chén trà 3D mới (GLB).
    const teaSet = this._loadGLBModel({
      file: "simple_tea_cup_set.glb",
      id: "teapot",
      position: [1.38, 0, 0.28],
      targetWidth: 1.22,
      rotationY: -0.22,
    });

    // Hơi nước trang trí vẫn chuyển động như phiên bản cũ.
    for (let i = 0; i < 4; i++) {
      const steam = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowSpriteTexture("rgba(255,250,242,0.5)", "rgba(255,250,242,0)"),
          transparent: true,
          opacity: 0.4,
          depthWrite: false,
        })
      );
      steam.position.set((i - 1.5) * 0.04, 0.34 + i * 0.1, 0.02);
      steam.scale.set(0.18, 0.18, 1);
      steam.userData.phase = i * 1.4;
      teaSet.add(steam);
      this.steamPuffs.push(steam);
    }

    // 6. Bánh kem dâu tây 3D mới (GLB).
    this._loadGLBModel({
      file: "strawberry_cake.glb",
      id: "cake",
      position: [2.26, 0, 0.42],
      targetHeight: 0.76,
    });

    // 7. Đĩa bánh donut 3D mới (GLB), vẫn dùng tương tác cookies để giữ luồng xử lý cũ.
    this._loadGLBModel({
      file: "donuts.glb",
      id: "cookies",
      position: [1.56, 0, 1.18],
      targetWidth: 0.68,
      rotationY: -0.18,
    });

    // 8. Máy chơi game Game Boy GLB, đặt nằm trên bàn với màn hình hướng lên.
    this._loadGLBModel({
      file: "game_boy_original.glb",
      id: "handheld",
      position: [2.14, 0, 1.18],
      targetWidth: 0.46,
      rotationX: -Math.PI / 2,
    });
  }

  _buildPetalsAndDust() {
    const colors = ["#d96e7f", "#efb8c3", "#c85b70", "#f1ddd5"];
    const mats = colors.map((color) =>
      new THREE.MeshStandardMaterial({
        map: createPetalTexture(color),
        alphaTest: 0.075,
        transparent: true,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );

    // Lưới nhiều phân đoạn được uốn nhẹ ở giữa để cánh hoa có độ cong,
    // không còn là những miếng phẳng/đa giác khi xoay trước camera.
    const petalGeo = new THREE.PlaneGeometry(0.145, 0.102, 14, 12);
    const positions = petalGeo.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i) / 0.0725;
      const y = positions.getY(i) / 0.051;
      const cup = Math.max(0, 1 - x * x) * Math.max(0, 1 - y * y);
      positions.setZ(i, 0.018 * cup);
    }
    positions.needsUpdate = true;
    petalGeo.computeVertexNormals();

    // Cánh hoa nằm rải rác trên mặt bàn.
    for (let i = 0; i < 20; i++) {
      const petal = new THREE.Mesh(petalGeo, mats[i % mats.length]);
      petal.position.set(
        (Math.random() - 0.5) * 4.35,
        0.018 + Math.random() * 0.004,
        Math.random() * 2.15 - 0.72
      );
      petal.rotation.set(-Math.PI / 2, (Math.random() - 0.5) * 0.22, Math.random() * Math.PI * 2);
      const scale = 0.72 + Math.random() * 0.55;
      petal.scale.setScalar(scale);
      this.scene.add(petal);
    }

    // Cánh hoa lơ lửng: rơi chậm, lượn ngang nhẹ và xoay 3 chiều tự nhiên.
    for (let i = 0; i < 22; i++) {
      const petal = new THREE.Mesh(petalGeo, mats[i % mats.length]);
      const baseX = (Math.random() - 0.5) * 5.0;
      const baseZ = (Math.random() - 0.5) * 2.7;
      petal.position.set(baseX, 0.45 + Math.random() * 3.05, baseZ);
      const scale = 0.7 + Math.random() * 0.7;
      petal.scale.setScalar(scale);
      petal.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );
      petal.userData = {
        baseX,
        baseZ,
        swayAmp: 0.12 + Math.random() * 0.16,
        swayDepth: 0.035 + Math.random() * 0.07,
        swaySpeed: 0.42 + Math.random() * 0.42,
        speedY: 0.11 + Math.random() * 0.13,
        phase: Math.random() * Math.PI * 2,
        spinSpeed: 0.32 + Math.random() * 0.55,
        tumbleSpeed: 0.28 + Math.random() * 0.48,
        tilt: 0.25 + Math.random() * 0.55,
      };
      this.scene.add(petal);
      this.petals.push(petal);
    }
  }

  _buildIntroRoses() {
    this.introRoses = createIntroRoseField(CAMERA_PRESETS.overview.pos[2]);
    this.scene.add(this.introRoses.group);
  }

  /** Chạy hiệu ứng vườn hoa hồng 3D nở & camera lao xuyên qua để hé lộ căn phòng */
  startIntroFlowers(onComplete) {
    this.introActive = true;
    this.introRoses.reset();
    this.introRoses.group.visible = true;

    this.camera.position.set(0, 2.82, 7.6);
    this.baseCamPos.set(0, 2.82, 7.6);
    this.camTarget.set(0, 1.32, -0.5);

    const tl = gsap.timeline({
      onComplete: () => {
        this.introRoses.group.visible = false;
        this.introActive = false;
        if (onComplete) onComplete();
      },
    });

    // Từng bông hoa bung nở từ tâm ra ngoài
    this.introRoses.roses.forEach((rose) => {
      tl.to(
        rose.scale,
        {
          x: rose.userData.baseScale,
          y: rose.userData.baseScale,
          z: rose.userData.baseScale,
          duration: 0.95,
          ease: "back.out(1.25)",
        },
        rose.userData.delay * 0.55
      );
    });

    // Camera tiến nhẹ xuyên qua hoa
    tl.to(
      this.baseCamPos,
      {
        x: CAMERA_PRESETS.overview.pos[0],
        y: CAMERA_PRESETS.overview.pos[1],
        z: CAMERA_PRESETS.overview.pos[2],
        duration: 2.35,
        ease: "power2.inOut",
      },
      1.35
    );
    tl.to(
      this.camTarget,
      {
        x: CAMERA_PRESETS.overview.target[0],
        y: CAMERA_PRESETS.overview.target[1],
        z: CAMERA_PRESETS.overview.target[2],
        duration: 2.1,
        ease: "power2.inOut",
      },
      1.45
    );

    // Các cánh hoa tản ra hai bên & mờ dần
    this.introRoses.roses.forEach((rose) => {
      tl.to(
        rose.position,
        {
          x: rose.userData.baseX + rose.userData.outDirX * 2.4,
          y: rose.userData.baseY + rose.userData.outDirY * 1.4,
          z: rose.userData.baseZ + 1.8,
          duration: 1.45,
          ease: "power2.in",
        },
        1.85
      );
    });

    const fadeProxy = { opacity: 1 };
    tl.to(
      fadeProxy,
      {
        opacity: 0,
        duration: 1.15,
        ease: "power2.out",
        onUpdate: () => this.introRoses.setOpacity(fadeProxy.opacity),
      },
      2.2
    );
  }

  skipIntro() {
    gsap.killTweensOf(this.baseCamPos);
    gsap.killTweensOf(this.camTarget);
    this.introRoses.group.visible = false;
    this.introActive = false;
    this.baseCamPos.set(...CAMERA_PRESETS.overview.pos);
    this.camTarget.set(...CAMERA_PRESETS.overview.target);
  }

  setModalOpen(open) {
    this.modalOpen = open;
    if (open && this.cb.onHover) this.cb.onHover(null);
  }

  _tweenCamera(position, target, duration = 1.15, ease = "power3.inOut") {
    // Hủy chuyển động trước đó để các lần nhấn liên tiếp không kéo camera lệch hướng.
    gsap.killTweensOf(this.baseCamPos);
    gsap.killTweensOf(this.camTarget);
    gsap.to(this.baseCamPos, {
      x: position.x,
      y: position.y,
      z: position.z,
      duration,
      ease,
    });
    gsap.to(this.camTarget, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration,
      ease,
    });
    this._emitDvdState();
  }

  /** Tự căn camera vào đúng vật thể vừa được nhấn, áp dụng chung cho mọi interactable. */
  focusObject(object, id = "item") {
    const root = object?.userData?.interactRoot || object;
    if (!root) return;

    root.updateWorldMatrix?.(true, true);
    const bounds = new THREE.Box3().setFromObject(root);
    if (bounds.isEmpty()) return;

    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const verticalFov = THREE.MathUtils.degToRad(this.camera.fov);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * Math.max(this.camera.aspect, 0.5));

    // Tính khoảng cách dựa trên kích thước thật để vật nhỏ không bị quá xa,
    // vật lớn không bị cắt khỏi khung hình.
    const fitHeight = (size.y * 0.5 + 0.12) / Math.tan(verticalFov / 2);
    const fitWidth = (size.x * 0.5 + 0.14) / Math.tan(horizontalFov / 2);
    const fitDepth = Math.max(size.z, 0.12) * 1.35;
    const distance = THREE.MathUtils.clamp(
      Math.max(fitHeight, fitWidth, fitDepth) * 1.12,
      1.05,
      2.65
    );

    // Hướng nhìn đi từ vật thể về phía trung tâm căn phòng, giữ góc nhìn tự nhiên.
    const overviewPosition = new THREE.Vector3(...CAMERA_PRESETS.overview.pos);
    const direction = overviewPosition.sub(center).normalize();
    if (direction.lengthSq() < 0.001) direction.set(0, 0.32, 0.95);

    const cameraPosition = center.clone().addScaledVector(direction, distance);
    const lookTarget = center.clone();
    lookTarget.y += Math.min(size.y * 0.035, 0.08);

    this.activeZoom = `item:${id}`;
    this._tweenCamera(cameraPosition, lookTarget, 1.05, "power3.out");
  }

  zoomTo(presetName = "overview") {
    const preset = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.overview;
    this.activeZoom = presetName;
    const position = new THREE.Vector3(...preset.pos);
    const target = new THREE.Vector3(...preset.target);
    this._tweenCamera(position, target, presetName === "overview" ? 1.4 : 1.15, "power3.inOut");
  }

  resetCamera() {
    // Thu parallax về giữa rồi kéo camera ra toàn cảnh bằng một nhịp zoom-out mượt.
    this.targetParallax.x = 0;
    this.targetParallax.y = 0;
    gsap.to(this.parallax, { x: 0, y: 0, duration: 0.55, ease: "power2.out" });
    this.zoomTo("overview");
  }

  insertOrEjectDisc() {
    if (this.isDiscAnimating) return;

    // Khi lấy đĩa hoặc đưa đĩa vào máy, ưu tiên khung hình máy DVD ngay lập tức.
    // _onClick() đã focus vào hộp CD trước đó; tween này chủ động thay thế tween ấy
    // để camera theo dõi toàn bộ thao tác chuyển đĩa thay vì đứng lại ở hộp đĩa.
    this.targetParallax.x = 0;
    this.targetParallax.y = 0;
    gsap.to(this.parallax, {
      x: 0,
      y: 0,
      duration: 0.45,
      ease: "power2.out",
    });
    this.zoomTo("dvd");

    if (!this.isDiscInserted) {
      // Gọi play ngay trong thao tác click của người dùng để trình duyệt cấp quyền
      // phát media có tiếng. Sau animation, video sẽ được tua về đầu khi hiện lên màn hình.
      this._primeDvdPlaybackFromGesture();
      this._insertDisc();
    } else {
      this._ejectDisc();
    }
  }

  _primeDvdPlaybackFromGesture() {
    const clip = this.config.dvdVideos[this.currentVideoIndex];
    if (!clip?.videoUrl || !this.videoEl) return;

    this.videoEl.src = clip.videoUrl;
    this.videoEl.loop = true;
    this.videoEl.playsInline = true;
    this.videoEl.muted = this.dvdMuted;
    // Nạp và xin quyền phát ngay trong click, nhưng giữ âm lượng 0 đến khi khay đóng.
    this.videoEl.volume = this.dvdMuted ? 0.9 : 0;
    try {
      this.videoEl.currentTime = 0;
    } catch {
      // Metadata có thể chưa tải, không ảnh hưởng việc bắt đầu play.
    }

    // Quan trọng: play() phải được gọi đồng bộ từ click/tap, không đợi GSAP hoặc setTimeout.
    const playRequest = this.videoEl.play();
    if (playRequest?.catch) {
      playRequest.catch((error) => {
        console.warn("Không thể khởi động âm thanh video DVD:", error);
      });
    }
  }

  _insertDisc() {
    this.isDiscAnimating = true;
    const tl = gsap.timeline({
      onComplete: () => {
        this.isDiscAnimating = false;
      },
    });

    tl.to(this.trayLidPivot.rotation, { x: -1.15, duration: 0.45, ease: "power2.out" }, 0);
    tl.to(
      this.cdDisc.position,
      { x: 0.08, y: 1.02, z: 0.14, duration: 0.52, ease: "power2.out" },
      0.08
    );
    tl.to(
      this.cdDisc.rotation,
      { y: Math.PI * 2, duration: 0.95, ease: "power2.inOut" },
      0.08
    );
    tl.to(
      this.cdDisc.position,
      {
        x: this.discTrayPos.x,
        y: this.discTrayPos.y,
        z: this.discTrayPos.z,
        duration: 0.48,
        ease: "power2.in",
      },
      0.62
    );
    tl.to(
      this.trayLidPivot.rotation,
      {
        x: 0,
        duration: 0.42,
        ease: "power2.inOut",
        onComplete: () => {
          this.isDiscInserted = true;
          this.isLoadingDisc = false;
          this.isScreenOn = true;
          this.isPlayingVideo = true;
          this.dvdElapsed = 0;
          this.dvdLedMat.color.set("#79f59d");
          this.dvdLedMat.emissive.set("#5ce686");
          this.dvdLedMat.emissiveIntensity = 1.6;
          // Khay vừa đóng: bật âm thanh và tua về đầu ngay khi hình video xuất hiện.
          this._applyCurrentVideoSource({ restartFromZero: true });
          this._emitDvdState();
        },
      },
      1.12
    );
  }

  _ejectDisc() {
    this.isDiscAnimating = true;
    this.isLoadingDisc = false;
    this.isPlayingVideo = false;
    this.videoEl.pause();
    this.screenMat.map = this.screenCanvasTex;
    this.screenMat.needsUpdate = true;

    const tl = gsap.timeline({
      onComplete: () => {
        this.isDiscInserted = false;
        this.isDiscAnimating = false;
        this.dvdLedMat.color.set("#524946");
        this.dvdLedMat.emissive.set("#524946");
        this.dvdLedMat.emissiveIntensity = 0.3;
        this._emitDvdState();
        this._paintDvdNow();
      },
    });

    tl.to(this.trayLidPivot.rotation, { x: -1.15, duration: 0.42, ease: "power2.out" }, 0);
    tl.to(
      this.cdDisc.position,
      { x: 0.14, y: 1.0, z: 0.18, duration: 0.45, ease: "power2.out" },
      0.16
    );
    tl.to(
      this.cdDisc.rotation,
      { y: 0, duration: 0.8, ease: "power2.inOut" },
      0.16
    );
    tl.to(
      this.cdDisc.position,
      {
        x: this.discRestPos.x,
        y: this.discRestPos.y,
        z: this.discRestPos.z,
        duration: 0.48,
        ease: "power2.in",
      },
      0.62
    );
    tl.to(this.trayLidPivot.rotation, { x: 0, duration: 0.42, ease: "power2.inOut" }, 1.1);
  }

  _applyCurrentVideoSource({ restartFromZero = false } = {}) {
    const clip = this.config.dvdVideos[this.currentVideoIndex];
    if (clip?.videoUrl) {
      const expectedSrc = new URL(clip.videoUrl, document.baseURI).href;
      if (this.videoEl.src !== expectedSrc) {
        this.videoEl.src = clip.videoUrl;
      }
      this.videoEl.muted = this.dvdMuted;
      this.videoEl.volume = 0.9;
      this.videoEl.loop = true;

      if (restartFromZero) {
        try {
          this.videoEl.currentTime = 0;
        } catch {
          // Seek sẽ được trình duyệt hoàn tất khi metadata sẵn sàng.
        }
      }

      const playback = this.isPlayingVideo && this.isScreenOn && this.videoEl.paused
        ? this.videoEl.play()
        : Promise.resolve();

      Promise.resolve(playback).then(() => {
        if (this.disposed || !this.isScreenOn) return;
        this.screenMat.map = this.videoTex;
        this.screenMat.needsUpdate = true;
      }).catch((error) => {
        console.warn("Video DVD không thể phát:", error);
        this.screenMat.map = this.screenCanvasTex;
        this.screenMat.needsUpdate = true;
      });
    } else {
      this.videoEl.pause();
      this.screenMat.map = this.screenCanvasTex;
      this.screenMat.needsUpdate = true;
    }
    this._paintDvdNow();
  }

  setDvdMuted(muted) {
    this.dvdMuted = Boolean(muted);
    if (this.videoEl) {
      this.videoEl.muted = this.dvdMuted;
      this.videoEl.volume = 0.9;
    }
  }

  toggleDvdPlayPause() {
    if (!this.isDiscInserted || this.isLoadingDisc) return;
    this.isPlayingVideo = !this.isPlayingVideo;
    const clip = this.config.dvdVideos[this.currentVideoIndex];
    if (clip?.videoUrl) {
      if (this.isPlayingVideo && this.isScreenOn) {
        this.videoEl.muted = this.dvdMuted;
        this.videoEl.volume = 0.9;
        this.videoEl.play().then(() => {
          if (this.disposed || !this.isScreenOn) return;
          this.screenMat.map = this.videoTex;
          this.screenMat.needsUpdate = true;
        }).catch((error) => {
          console.warn("Nhấn Play để cho phép trình duyệt phát video:", error);
        });
      } else {
        this.videoEl.pause();
      }
    }
    this._paintDvdNow();
    this._emitDvdState();
  }

  toggleDvdPower() {
    this.isScreenOn = !this.isScreenOn;
    if (!this.isScreenOn) {
      this.videoEl.pause();
      this.screenMat.map = this.screenCanvasTex;
    } else if (this.isDiscInserted && !this.isLoadingDisc) {
      this._applyCurrentVideoSource();
    }
    this._paintDvdNow();
    this._emitDvdState();
  }

  switchDvdVideo(delta = 1) {
    const len = this.config.dvdVideos.length;
    this.currentVideoIndex = (this.currentVideoIndex + delta + len) % len;
    this.dvdElapsed = 0;
    if (this.isDiscInserted && !this.isLoadingDisc) {
      this.isPlayingVideo = true;
      this._applyCurrentVideoSource();
    }
    this._emitDvdState();
  }

  _paintDvdNow() {
    const clip = this.config.dvdVideos[this.currentVideoIndex];
    paintDvdScreenCanvas(
      this.screenCtx,
      this.screenCanvas.width,
      this.screenCanvas.height,
      {
        isScreenOn: this.isScreenOn,
        isDiscInserted: this.isDiscInserted,
        isLoadingDisc: this.isLoadingDisc,
        isPlayingVideo: this.isPlayingVideo,
        elapsed: this.dvdElapsed,
        timecode: formatTimecode(this.dvdElapsed),
      },
      clip
    );
    this.screenCanvasTex.needsUpdate = true;
  }

  _emitDvdState() {
    if (!this.cb.onDvdStateChange) return;
    this.cb.onDvdStateChange({
      isDiscInserted: this.isDiscInserted,
      isLoadingDisc: this.isLoadingDisc,
      isPlayingVideo: this.isPlayingVideo,
      isScreenOn: this.isScreenOn,
      currentVideoIndex: this.currentVideoIndex,
      activeZoom: this.activeZoom,
      timecode: formatTimecode(this.dvdElapsed),
    });
  }

  _spawnSparkles(pos, color = "#ffd97a", count = 14) {
    const mat = new THREE.SpriteMaterial({
      map: createGlowSpriteTexture(color, "rgba(255,200,120,0)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    for (let i = 0; i < count; i++) {
      const sp = new THREE.Sprite(mat.clone());
      sp.position.copy(pos);
      sp.scale.set(0.16, 0.16, 1);
      sp.userData = {
        vx: (Math.random() - 0.5) * 0.9,
        vy: 0.7 + Math.random() * 0.9,
        vz: (Math.random() - 0.5) * 0.9,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.6,
      };
      this.scene.add(sp);
      this.sparkles.push(sp);
    }
  }

  triggerCandleWish() {
    gsap.fromTo(
      this.candleLight,
      { intensity: 5.5 },
      { intensity: 2.8, duration: 1.5, ease: "power2.out" }
    );
    this._spawnSparkles(new THREE.Vector3(0.86, 0.34, 0.04), "#ffe38e", 14);
  }

  triggerCakeCelebration() {
    // Không tạo lửa trên bánh kem; chỉ giữ hiệu ứng bụi sáng khi người dùng chạm bánh.
    this._spawnSparkles(new THREE.Vector3(2.26, 0.74, 0.42), "#ffd6e0", 18);
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    this._onPointerMove = (e) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.pointer.set(nx, ny);
      this.targetParallax.x = nx * 0.28;
      this.targetParallax.y = ny * 0.14;

      if (this.introActive || this.modalOpen) return;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactables, false);
      const hitId = hits.length > 0 ? hits[0].object.userData.interactId : null;

      if (hitId !== this.hoveredId) {
        this.hoveredId = hitId;
        this.renderer.domElement.style.cursor = hitId ? "pointer" : "default";
        if (this.cb.onHover) {
          if (!hitId) {
            this.cb.onHover(null);
          } else if (hitId.startsWith("book_")) {
            const bi = Number(hitId.split("_")[1]);
            this.cb.onHover(`Cuốn sổ "${this.config.books[bi]?.spineTitle}" (Mở đọc 3D)`);
          } else {
            this.cb.onHover(HOVER_LABELS[hitId] || null);
          }
        }
      }
    };

    this._onClick = (event) => {
      if (this.introActive || this.modalOpen) return;
      // Dùng chính tọa độ click, không phụ thuộc người dùng đã rê chuột trước đó hay chưa.
      const rect = this.renderer.domElement.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      this.pointer.set(nx, ny);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactables, false);
      if (hits.length === 0) return;
      const hit = hits[0].object;
      const id = hit.userData.interactId;
      const meta = hit.userData.meta || {};

      // Mọi vật thể tương tác đều zoom vào trước khi chạy hành động riêng.
      // DVD vẫn có preset chuyên biệt sau khi đĩa được nạp xong.
      this.focusObject(hit, id);
      if (this.cb.onSelect) this.cb.onSelect(id, meta);
    };

    window.addEventListener("resize", this._onResize);
    this.renderer.domElement.addEventListener("pointermove", this._onPointerMove);
    this.renderer.domElement.addEventListener("click", this._onClick);
  }

  _animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this._animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // 1. Camera parallax mượt
    this.parallax.x += (this.targetParallax.x - this.parallax.x) * 0.05;
    this.parallax.y += (this.targetParallax.y - this.parallax.y) * 0.05;
    const parallaxScale = this.activeZoom === "overview" && !this.introActive ? 1 : 0.25;
    this.camera.position.set(
      this.baseCamPos.x + this.parallax.x * parallaxScale,
      this.baseCamPos.y + this.parallax.y * parallaxScale,
      this.baseCamPos.z
    );
    this.camera.lookAt(this.camTarget);

    // 2. Hoa hồng intro khẽ đung đưa
    if (this.introRoses.group.visible) {
      this.introRoses.roses.forEach((r) => {
        r.rotation.z += Math.sin(t * r.userData.swaySpeed + r.userData.swayPhase) * 0.002;
      });
    }

    // 3. Nhấp nháy ngọn nến tự nhiên + đèn fairy lights
    const flicker = Math.sin(t * 9.5) * 0.2 + Math.sin(t * 17.3) * 0.12;
    this.candleLight.intensity = Math.max(1.8, this.candleLight.intensity * 0.96 + (2.8 + flicker) * 0.04);
    this.flameMesh.scale.set(1 + flicker * 0.14, 1 + flicker * 0.28, 1);
    this.candleHalo.scale.setScalar(0.62 + flicker * 0.08);
    this.bulbSprites.forEach((sp) => {
      const shimmer = Math.sin(t * 1.75 + sp.userData.phase) * 0.075
        + Math.sin(t * 3.1 + sp.userData.phase * 0.7) * 0.025;
      sp.material.opacity = sp.userData.baseOpacity + shimmer;
      const glowScale = 0.36 + Math.sin(t * 1.25 + sp.userData.phase) * 0.018;
      sp.scale.set(glowScale, glowScale, 1);
    });

    // 4. Hơi nước ấm trên tách trà
    this.steamPuffs.forEach((sp) => {
      const cycle = ((t * 0.36 + sp.userData.phase) % 1);
      sp.position.y = 0.22 + cycle * 0.52;
      sp.position.x = Math.sin(t * 1.4 + sp.userData.phase) * 0.05;
      sp.material.opacity = Math.sin(cycle * Math.PI) * 0.42;
      const sc = 0.12 + cycle * 0.16;
      sp.scale.set(sc, sc, 1);
    });

    // 5. Hiệu ứng hover nhô nhẹ cho 4 cuốn sách
    this.bookMeshes.forEach((bm, idx) => {
      const targetY = this.hoveredId === `book_${idx}` ? 0.14 : 0;
      bm.position.y += (targetY - bm.position.y) * 0.12;
    });

    // 6. Cánh hoa rơi mềm: chuyển động lượn theo quỹ đạo sin, xoay chậm 3 chiều.
    this.petals.forEach((p) => {
      const data = p.userData;
      p.position.y -= data.speedY * delta;
      p.position.x = data.baseX + Math.sin(t * data.swaySpeed + data.phase) * data.swayAmp;
      p.position.z = data.baseZ + Math.cos(t * data.swaySpeed * 0.78 + data.phase) * data.swayDepth;
      p.rotation.x = Math.sin(t * data.tumbleSpeed + data.phase) * data.tilt;
      p.rotation.y += data.spinSpeed * delta;
      p.rotation.z += Math.sin(t * 0.72 + data.phase) * 0.22 * delta;

      if (p.position.y < 0.06) {
        data.baseX = (Math.random() - 0.5) * 5.0;
        data.baseZ = (Math.random() - 0.5) * 2.7;
        data.phase = Math.random() * Math.PI * 2;
        p.position.set(data.baseX, 3.55 + Math.random() * 0.5, data.baseZ);
      }
    });

    // 7. Sparkles khi bấm nến/bánh kem
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.userData.life += delta;
      sp.position.x += sp.userData.vx * delta;
      sp.position.y += sp.userData.vy * delta;
      sp.position.z += sp.userData.vz * delta;
      sp.material.opacity = Math.max(0, 1 - sp.userData.life / sp.userData.maxLife);
      if (sp.userData.life >= sp.userData.maxLife) {
        this.scene.remove(sp);
        sp.material.dispose();
        this.sparkles.splice(i, 1);
      }
    }

    // 8. Cập nhật màn hình DVD + ánh sáng hắt
    const screenLit = this.isScreenOn && this.isDiscInserted;
    this.screenBounceLight.intensity += ((screenLit ? 1.4 : 0.0) - this.screenBounceLight.intensity) * 0.08;
    if (this.isPlayingVideo && !this.isLoadingDisc && this.isScreenOn) {
      this.dvdElapsed += delta;
    }
    if (t - this.lastScreenPaint > 0.08 && this.screenMat.map === this.screenCanvasTex) {
      this.lastScreenPaint = t;
      this._paintDvdNow();
    }

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    gsap.killTweensOf(this.baseCamPos);
    gsap.killTweensOf(this.camTarget);
    gsap.killTweensOf(this.candleLight);
    window.removeEventListener("resize", this._onResize);
    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener("pointermove", this._onPointerMove);
      this.renderer.domElement.removeEventListener("click", this._onClick);
      this.renderer.domElement.remove();
    }
    this.videoEl.pause();
    this.videoEl.src = "";
    this.introRoses.dispose();
    this.renderer.dispose();
  }
}
