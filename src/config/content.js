/**
 * =====================================================================
 * FILE CẤU HÌNH NỘI DUNG — Chỉ cần sửa file này, không cần chạm code 3D
 * =====================================================================
 * Khi thêm ảnh/video: bỏ file vào `public/assets/`.
 * Nhạc nền được tách riêng trong `public/audio/`.
 * Đường dẫn tài nguyên được publicAsset() tự gắn BASE_URL cho localhost và GitHub Pages.
 */
const publicAsset = (path) =>
  `${import.meta.env.BASE_URL}${String(path).replace(/^\/+/, "")}`;

export const ROOM_CONFIG = {
  appTitle: "Khoa Văn ♡ Cẩm Nhung | Romantic Memory Room",
  recipientName: "Cẩm Nhung",
  senderName: "Khoa Văn",
  introHint: "Chạm vào phong bì để mở món quà Khoa Văn dành tặng Cẩm Nhung",
  revealButtonText: "Mở kỷ niệm",

  /* Danh sách nhạc nền: 3 bài do Khoa Văn cung cấp */
  playlist: [
    {
      id: "track-1",
      title: "Mãi Mãi Bên Nhau",
      artist: "Noo Phước Thịnh",
      audioUrl: publicAsset("/audio/mai-mai-ben-nhau-noo-phuoc-thinh.mp3"),
      mimeType: "audio/mpeg",
    },
    {
      id: "track-2",
      title: "Em Đồng Ý (I Do)",
      artist: "Đức Phúc feat. 911 & Khắc Hưng",
      audioUrl: publicAsset("/audio/em-dong-y-duc-phuc.mp3"),
      mimeType: "audio/mpeg",
    },
    {
      id: "track-3",
      title: "Bâng Khuâng",
      artist: "JustaTee",
      audioUrl: publicAsset("/audio/bang-khuang-justatee.mp3"),
      mimeType: "audio/mpeg",
    },
  ],

  /* Danh sách video / slideshow phát trên màn hình DVD/Laptop cổ điển */
  dvdVideos: [
    {
      id: "clip-1",
      title: "Món quà dành cho Cẩm Nhung",
      videoUrl: publicAsset("/assets/memories/videos/video-01.mp4"), // Ví dụ: "/assets/video1.mp4"
      durationSec: 21,
      caption: "Khoa Văn gửi Cẩm Nhung một lời chúc nhỏ, được lưu giữ trong căn phòng kỷ niệm.",
      palette: ["#2d1d24", "#9e5768", "#f3be9a"],
      theme: "cityNight",
    },
    {
      id: "clip-2",
      title: "Một ngày bên biển",
      videoUrl: publicAsset("/assets/memories/videos/video-02.mp4"), // Ví dụ: "/assets/video2.mp4"
      durationSec: 20,
      caption: "Anh gom những khoảnh khắc đẹp của hai đứa vào căn phòng nhỏ này để em có thể mỉm cười mỗi khi mở ra.",
      palette: ["#231920", "#69414a", "#e4c2a2"],
      theme: "coupleGlow",
    },
    {
      id: "clip-3",
      title: "Khoảnh khắc của chúng mình",
      videoUrl: publicAsset("/assets/memories/videos/video-03.mp4"),
      durationSec: 23,
      caption: "Những khoảnh khắc Khoa Văn muốn cùng Cẩm Nhung lưu giữ thật lâu.",
      palette: ["#1e2d40", "#4d6785", "#f5be93"],
      theme: "sunsetHill",
    },
  ],

  /* Ảnh dùng cho khung ảnh bàn bên phải, ảnh Polaroid trên tường & lightbox */
  galleryPhotos: [
    {
      id: "photo-main",
      title: "Chiều hoàng hôn bên nhau",
      date: "Tháng 5 · 2026",
      url: publicAsset("/assets/memories/photos/photo-01.jpg"), // Ví dụ: "/assets/frame-main.jpg"
      caption: "Anh muốn giữ lại khoảnh khắc bình yên khi được ở cạnh em.",
      palette: ["#f6bf8c", "#b5695b", "#402527"],
      theme: "couple",
    },
    {
      id: "photo-polaroid-1",
      title: "Phố lên đèn",
      date: "Tháng 7 · 2026",
      url: publicAsset("/assets/memories/photos/photo-02.jpg"),
      caption: "Phố lên đèn, anh vẫn chỉ muốn được đi cạnh em.",
      palette: ["#ffbd80", "#8d495e", "#2b1d2c"],
      theme: "cityNight",
    },
    {
      id: "photo-polaroid-2",
      title: "Buổi sáng cà phê",
      date: "Tháng 8 · 2026",
      url: publicAsset("/assets/memories/photos/photo-03.jpg"),
      caption: "Một ly cà phê ấm và nụ cười của em làm buổi sáng dịu dàng hơn.",
      palette: ["#ecd5bb", "#a97d5e", "#4e3326"],
      theme: "cafe",
    },
    {
      id: "photo-polaroid-3",
      title: "Dã ngoại trên cỏ",
      date: "Tháng 10 · 2026",
      url: publicAsset("/assets/memories/photos/photo-04.jpg"),
      caption: "Một ngày chậm rãi bên em cũng đủ trở thành kỷ niệm đẹp.",
      palette: ["#c2d7b4", "#6e9168", "#2d452e"],
      theme: "picnic",
    },
    {
      id: "photo-polaroid-4",
      title: "Bầu trời tháng Mười Hai",
      date: "Tháng 12 · 2026",
      url: publicAsset("/assets/memories/photos/photo-05.jpg"),
      caption: "Mỗi lần nhìn bầu trời tím hồng, anh lại muốn chia sẻ khoảnh khắc ấy cùng em.",
      palette: ["#8aa6c9", "#e6b0a1", "#46354d"],
      theme: "sunsetHill",
    },
    {
      id: "photo-new-selfie",
      title: "Khoa Văn & Cẩm Nhung",
      date: "Kỷ niệm",
      url: publicAsset("/assets/memories/photos/photo-14.jpg"),
      caption: "Một khoảnh khắc nhỏ mà anh muốn lưu giữ thật lâu cùng em.",
      palette: ["#d4c4a9", "#8d9eae", "#28384d"],
      theme: "couple",
    },
  ],

  /* Thẻ thư tình đặt trên bàn phía trước hộp bắp rang */
  loveNoteCard: {
    eyebrow: "GỬI CẨM NHUNG, TỪ KHOA VĂN",
    body: "Cẩm Nhung à, anh làm căn phòng này để lưu giữ những khoảnh khắc đẹp của hai đứa mình. Mong em luôn mỉm cười mỗi khi mở ra. Thương em.",
    signature: "— Khoa Văn",
  },

  /* Lời chúc khi bấm vào bánh kem dâu */
  birthdayWish: {
    eyebrow: "DÀNH RIÊNG CHO CẨM NHUNG",
    title: "Mong em luôn rạng rỡ",
    message:
      "Cẩm Nhung à, thổi nhẹ một hơi nhé! Anh mong những ước mơ của em sẽ dần thành hiện thực, ngày nào em cũng có lý do để mỉm cười và luôn được yêu thương thật nhiều.",
    tag: "Một chút ngọt ngào dành cho em",
  },

  /* 4 cuốn sổ album dựng đứng bên trái */
  books: [
    {
      id: "book-0",
      spineTitle: "summer days",
      volume: "VOLUME 2",
      color: "#a88bbd",
      darkColor: "#7e5e96",
      symbol: "✿",
      coverPhoto: "",
      coverTheme: "sunsetHill",
      coverPalette: ["#f3be96", "#8c6175", "#382839"],
      pages: [
        {
          id: "b0-p1",
          photo: publicAsset("/assets/memories/photos/photo-06.jpg"),
          theme: "couple",
          palette: ["#efd0b2", "#a56969", "#3c262a"],
          caption: "buổi chiều nắng vàng",
          defaultText: "Anh vẫn nhớ buổi chiều nắng vàng ấy. Mong sớm được cùng em tạo thêm nhiều khoảnh khắc đẹp như thế.",
          editable: true,
        },
        {
          id: "b0-p2",
          photo: publicAsset("/assets/memories/photos/photo-07.jpg"),
          theme: "picnic",
          palette: ["#b8d1ab", "#6f966f", "#2f4a37"],
          caption: "mùa hè dịu dàng",
          defaultText: "Anh thích những buổi chiều được đi bên em, chậm rãi ngắm hàng cây và kể nhau nghe những chuyện nhỏ.",
          editable: true,
        },
      ],
    },
    {
      id: "book-1",
      spineTitle: "sunday morning",
      volume: "VOLUME 1",
      color: "#d4948a",
      darkColor: "#a5645b",
      symbol: "♡",
      coverPhoto: "",
      coverTheme: "cafe",
      coverPalette: ["#ebd3b8", "#b37c5e", "#4b3025"],
      pages: [
        {
          id: "b1-p1",
          photo: publicAsset("/assets/memories/photos/photo-08.jpg"),
          theme: "cafe",
          palette: ["#edd7bf", "#ad8061", "#4e3426"],
          caption: "sáng chủ nhật bình yên",
          defaultText: "Chỉ cần một tách trà ấm, chút bánh ngọt và có em ngồi cạnh, buổi sáng đã trở nên thật dịu dàng.",
          editable: true,
        },
        {
          id: "b1-p2",
          photo: publicAsset("/assets/memories/photos/photo-09.jpg"),
          theme: "cityNight",
          palette: ["#f6bd8c", "#8e5166", "#2c1e2e"],
          caption: "những buổi tối ấm áp",
          defaultText: "Anh mong những buổi sáng sau này vẫn có thể bắt đầu bằng nụ cười của em.",
          editable: true,
        },
      ],
    },
    {
      id: "book-2",
      spineTitle: "golden hour",
      volume: "VOLUME 3",
      color: "#ccbe8f",
      darkColor: "#9c8d5f",
      symbol: "✦",
      coverPhoto: "",
      coverTheme: "cityNight",
      coverPalette: ["#f7bd79", "#b86b5e", "#412a3e"],
      pages: [
        {
          id: "b2-p1",
          photo: publicAsset("/assets/memories/photos/photo-10.jpg"),
          theme: "sunsetHill",
          palette: ["#ffd08a", "#c96e62", "#3d2638"],
          caption: "khoảnh khắc hoàng hôn",
          defaultText: "Hoàng hôn hôm ấy đẹp thật, nhưng điều anh muốn giữ lại nhất là khoảnh khắc được ở cạnh em.",
          editable: true,
        },
        {
          id: "b2-p2",
          photo: publicAsset("/assets/memories/photos/photo-11.jpg"),
          theme: "couple",
          palette: ["#f4caa4", "#9e686b", "#3d2730"],
          caption: "dưới ánh đèn vàng",
          defaultText: "Ánh đèn vàng làm con phố dịu lại, còn nụ cười của em khiến ngày bình thường trở nên đặc biệt.",
          editable: true,
        },
      ],
    },
    {
      id: "book-3",
      spineTitle: "us always",
      volume: "VOLUME 4",
      color: "#89a387",
      darkColor: "#5e785c",
      symbol: "❀",
      coverPhoto: "",
      coverTheme: "picnic",
      coverPalette: ["#bfd6b9", "#6c916f", "#2e4835"],
      pages: [
        {
          id: "b3-p1",
          photo: publicAsset("/assets/memories/photos/photo-12.jpg"),
          theme: "picnic",
          palette: ["#c2d9b8", "#74966e", "#314933"],
          caption: "dành riêng cho hai đứa",
          defaultText: "Cảm ơn em, Cẩm Nhung, vì đã cùng anh tạo nên những kỷ niệm mà anh luôn muốn nâng niu.",
          editable: true,
        },
        {
          id: "b3-p2",
          photo: publicAsset("/assets/memories/photos/photo-13.jpg"),
          theme: "sunsetHill",
          palette: ["#a0b4cf", "#e7b2a6", "#423348"],
          caption: "chương tiếp theo",
          defaultText: "Anh mong chúng ta sẽ còn viết tiếp thật nhiều chương đẹp. Thương em, Cẩm Nhung.",
          editable: true,
        },
      ],
    },
  ],

  /* Lời nhắn khi bấm vào các vật dụng trang trí trong phòng */
  itemMessages: {
    candle: {
      eyebrow: "NGỌN NẾN NHỎ",
      title: "Giữ mãi sự ấm áp",
      message: "Anh gửi em một chút bình yên. Mong hôm nay và cả những ngày sau, em luôn gặp nhiều điều dịu dàng.",
    },
    teapot: {
      eyebrow: "BỘ ẤM CHÉN TRÀ",
      title: "Một buổi trà chiều cùng em",
      message: "Sau một ngày dài, anh mong em có một khoảng lặng thật dễ chịu, một tách trà ấm và thật nhiều bình yên.",
    },
    teacup: {
      eyebrow: "TÁCH TRÀ ẤM",
      title: "Hương trà còn vương khói",
      message: "Một ngụm trà ấm cho buổi tối dịu lại. Nhớ nghỉ ngơi và chăm sóc bản thân nhé, em.",
    },
    popcorn: {
      eyebrow: "MOVIE NIGHT",
      title: "Tối xem phim nhé, em!",
      message: "Bắp rang đã sẵn sàng rồi. Chọn một chiếc đĩa và cùng anh xem lại những khoảnh khắc đáng nhớ nhé.",
    },
    notebook: {
      eyebrow: "SỔ GHI CHÚ",
      title: "Những điều nhỏ nhặt đáng yêu",
      message: "Anh muốn lưu lại cả những điều nhỏ xíu, để sau này hai đứa mình mở ra và cùng mỉm cười.",
    },
    plant: {
      eyebrow: "CHẬU CÂY BÊN BÀN",
      title: "Lớn lên mỗi ngày",
      message: "Như chậu cây xanh này, anh mong tình cảm của chúng ta sẽ lớn dần qua từng ngày quan tâm và chăm chút.",
    },
    vase: {
      eyebrow: "BÌNH HOA THỦY TINH",
      title: "Hoa vẫn nở",
      message: "Anh chọn những bông hồng phấn này vì muốn dành tặng em một góc nhỏ thật dịu dàng trong căn phòng.",
    },
    cookies: {
      eyebrow: "ĐĨA BÁNH DONUT",
      title: "Một vòng ngọt ngào",
      message: "Một chút ngọt ngào dành riêng cho em. Mong buổi xem phim của hai đứa mình sẽ thật vui.",
    },
    handheld: {
      eyebrow: "RETRO CONSOLE",
      title: "Level Up: Hạnh phúc",
      message: "Có em làm đồng đội, trò chơi nào cũng vui hơn. Hẹn em một ván thật đáng nhớ nhé!",
    },
  },
};
