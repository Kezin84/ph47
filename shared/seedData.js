import { DEFAULT_SITE_SETTINGS } from './siteDefaults.js'

const BASE_TS = 1765000000000

export const SEED_PROJECT_CATEGORIES = [
  {
    id: 'PCAT-BIETTHU',
    name: 'Biệt thự & Dinh thự',
    slug: 'biet-thu',
    description:
      'Thiết kế kiến trúc và thi công hoàn thiện biệt thự tân cổ điển, biệt thự hiện đại chuẩn tỷ lệ thẩm mỹ tại PH_47 DESIGN.',
    order: 1,
  },
  {
    id: 'PCAT-NHAPHO',
    name: 'Nhà phố & Không gian sống',
    slug: 'nha-pho',
    description:
      'Giải pháp kiến trúc nhà phố thông tầng, tối ưu ánh sáng tự nhiên và bảng màu xám – đà – kem sang trọng.',
    order: 2,
  },
  {
    id: 'PCAT-CANHO',
    name: 'Nội thất Căn hộ & Phòng ngủ',
    slug: 'noi-that-can-ho',
    description:
      'Thiết kế nội thất phòng ngủ Master, căn hộ cao cấp với gỗ tự nhiên, đá vân mây và ánh sáng gián tiếp tinh tế.',
    order: 3,
  },
  {
    id: 'PCAT-VANPHONG',
    name: 'Văn phòng & Không gian Lãnh đạo',
    slug: 'noi-that-van-phong',
    description:
      'Thiết kế phòng giám đốc, văn phòng điều hành phong cách đương đại chuẩn mực, khẳng định vị thế doanh nghiệp.',
    order: 4,
  },
]

export const SEED_PRODUCT_CATEGORIES = [
  {
    id: 'PRCAT-NOITHATGO',
    name: 'Nội thất Phòng khách & Bếp',
    slug: 'noi-that-phong-khach-bep',
    description:
      'Đảo bếp đá nung kết, hệ tủ bếp chữ L, bàn ăn và vách ốp kiến trúc may đo theo bản vẽ tại xưởng PH_47 DESIGN.',
    order: 1,
  },
  {
    id: 'PRCAT-VANPHONG',
    name: 'Nội thất Văn phòng Lãnh đạo',
    slug: 'noi-that-van-phong-lanh-dao',
    description:
      'Bàn giám đốc khối Monolith, hệ tủ sách âm tường đèn LED hắt ấm và đồ gỗ văn phòng may đo cao cấp.',
    order: 2,
  },
  {
    id: 'PRCAT-OPVACH',
    name: 'Vách Ốp & Hạng mục Kiến trúc',
    slug: 'vach-op-hang-muc-kien-truc',
    description:
      'Vách lam gỗ kết hợp đá marble, cầu thang kính cường lực khung thép và các hạng mục hoàn thiện kiến trúc tinh xảo.',
    order: 3,
  },
]

export const SEED_PROJECTS = [
  {
    id: 'PRJ-01',
    title: 'Không Gian Phòng Khách – Bếp Ăn Thông Tầng Tông Xám Kem',
    slug: 'khong-gian-phong-khach-bep-an-xam-kem',
    categoryId: 'PCAT-NHAPHO',
    categoryName: 'Nhà phố & Không gian sống',
    categorySlug: 'nha-pho',
    style: 'Modern Warm Minimalism',
    area: '240 m² (3 tầng)',
    location: 'Phú Yên',
    year: '2026',
    scale: 'Thiết kế & Thi công Nội thất trọn gói',
    featured: true,
    status: 'published',
    sortOrder: 1,
    coverImage: '/images/project-modern-kitchen-living.webp',
    coverAlt: 'Nội thất phòng khách bếp ăn hiện đại tông xám đà kem và đá marble do PH_47 DESIGN thực hiện',
    images: [
      {
        url: '/images/project-modern-kitchen-living.webp',
        alt: 'Tổng thể phòng bếp đảo đá kem liền bàn ăn và cầu thang kính hiện đại PH_47 DESIGN',
      },
      {
        url: '/images/project-master-bedroom.webp',
        alt: 'Không gian phòng ngủ Master phối lam gỗ nâu đà cùng đá vân mây đồng bộ dự án',
      },
    ],
    summary:
      'Giải pháp không gian mở kết nối phòng khách, cầu thang kính khung thép và khu bếp đảo đá vân mây trên nền bảng màu xám đà – kem thanh lịch.',
    descriptionHtml:
      '<p>Công trình nhà phố hiện đại được đội ngũ <strong>PH_47 DESIGN</strong> phát triển dựa trên trục ánh sáng tự nhiên xuyên suốt từ mặt tiền tới khu vực bếp ăn. Bảng màu chủ đạo kết hợp nền đá lát kem vân mây, hệ tủ bếp màu xám đà bóng mịn và đảo bếp ốp đá travertine ấm áp.</p><h2>Điểm nhấn kiến trúc &amp; vật liệu</h2><ul><li><strong>Liên thông không gian:</strong> Bỏ vách ngăn cứng, dùng đảo bếp liền bàn ăn 6 ghế làm tâm điểm gắn kết gia đình.</li><li><strong>Cầu thang kính khung tối:</strong> Giải phóng tầm nhìn, tận dụng gầm cầu thang làm hệ tủ rượu âm tường có đèn LED hắt nhẹ.</li><li><strong>Hệ trần giật cấp bo cong:</strong> Kết hợp đèn LED line mảnh và chùm đèn thả pha lê tạo chiều sâu sang trọng về đêm.</li></ul>',
    seoTitle: 'Thiết Kế Nhà Phố Phòng Khách Bếp Xám Kem | PH_47 DESIGN',
    seoDescription:
      'Dự án thiết kế nội thất nhà phố 240m² với phòng khách bếp thông tầng tông xám đà kem, đảo bếp đá vân mây và cầu thang kính tối giản bởi PH_47 DESIGN.',
    createdAt: BASE_TS,
    updatedAt: BASE_TS,
  },
  {
    id: 'PRJ-02',
    title: 'Biệt Thự Tân Cổ Điển 3 Tầng Mái Kính Sân Thượng',
    slug: 'biet-thu-tan-co-dien-3-tang-mai-kinh',
    categoryId: 'PCAT-BIETTHU',
    categoryName: 'Biệt thự & Dinh thự',
    categorySlug: 'biet-thu',
    style: 'Tân Cổ Điển Đương Đại',
    area: '380 m² (Sàn 3 tầng)',
    location: 'Nam Trung Bộ',
    year: '2026',
    scale: 'Thiết kế Kiến trúc & Nội thất',
    featured: true,
    status: 'published',
    sortOrder: 2,
    coverImage: '/images/project-neoclassical-villa.webp',
    coverAlt: 'Phối cảnh mặt tiền biệt thự tân cổ điển 3 tầng trắng kem có mái kính sân thượng bởi PH_47 DESIGN',
    images: [
      {
        url: '/images/project-neoclassical-villa.webp',
        alt: 'Mặt tiền biệt thự tân cổ điển 3 tầng cột vuông thanh thoát và ban công sắt nghệ thuật',
      },
      {
        url: '/images/project-modern-kitchen-living.webp',
        alt: 'Không gian sinh hoạt tầng trệt sang trọng nối tiếp ngôn ngữ kiến trúc bên ngoài',
      },
    ],
    summary:
      'Hình khối đăng đối vững chãi, lược bỏ chi tiết rườm rà để giữ lại đường phào chỉ sắc nét trên nền sơn trắng kem, kết hợp sân thượng mái kính đón sáng.',
    descriptionHtml:
      '<p>Biệt thự 3 tầng được kiến trúc sư <strong>PH_47 DESIGN</strong> xử lý theo hướng Tân Cổ Điển tiết chế: hệ thức cột vuông khỏe khoắn kết hợp đường gờ phào ngang tạo cảm giác bề thế nhưng vẫn nhẹ nhàng, không lỗi thời theo năm tháng.</p><h2>Giải pháp công năng &amp; vi khí hậu</h2><ul><li><strong>Sảnh đón nâng cốt bậc tam cấp ốp đá tự nhiên:</strong> Tạo độ sang trọng ngay từ lối vào và chống ẩm hiệu quả.</li><li><strong>Hệ mái kính khung thép tầng thượng:</strong> Biến sân thượng thành vườn trà thư giãn chắn nắng mưa linh hoạt.</li><li><strong>Ban công sắt mỹ thuật sơn tĩnh điện:</strong> Tương phản tinh tế cùng nền tường kem sáng và mảng xanh tiểu cảnh.</li></ul>',
    seoTitle: 'Biệt Thự Tân Cổ Điển 3 Tầng Mái Kính Đẹp | PH_47 DESIGN',
    seoDescription:
      'Chiêm ngưỡng công trình biệt thự tân cổ điển 3 tầng diện tích 380m² với mặt tiền trắng kem tinh giản, ban công xanh và sân thượng mái kính bởi PH_47 DESIGN.',
    createdAt: BASE_TS + 1000,
    updatedAt: BASE_TS + 1000,
  },
  {
    id: 'PRJ-03',
    title: 'Văn Phòng Giám Đốc Phong Cách Đương Đại Xám – Gỗ',
    slug: 'van-phong-giam-doc-hien-dai-xam-go',
    categoryId: 'PCAT-VANPHONG',
    categoryName: 'Văn phòng & Không gian Lãnh đạo',
    categorySlug: 'noi-that-van-phong',
    style: 'Executive Minimalism',
    area: '48 m²',
    location: 'TP. Tuy Hòa & Toàn quốc',
    year: '2026',
    scale: 'Thiết kế & Thi công Nội thất may đo',
    featured: true,
    status: 'published',
    sortOrder: 3,
    coverImage: '/images/project-manager-office.webp',
    coverAlt: 'Nội thất phòng làm việc giám đốc hiện đại tông xám đá và hệ tủ gỗ đèn LED hắt ấm PH_47 DESIGN',
    images: [
      {
        url: '/images/project-manager-office.webp',
        alt: 'Góc nhìn chính diện bàn giám đốc khối Monolith xám đá và hệ tủ sách đối xứng có đèn LED',
      },
    ],
    summary:
      'Không gian điều hành chuẩn mực với bố cục đối xứng uy nghiêm, hệ tủ hậu vân gỗ xám khói tích hợp đèn LED 3000K và bàn làm việc Monolith sắc nét.',
    descriptionHtml:
      '<p>Phòng làm việc lãnh đạo không chỉ là nơi xử lý công việc mà còn đại diện trực tiếp cho tư duy và vị thế doanh nghiệp. <strong>PH_47 DESIGN</strong> lựa chọn gam xám ghi trầm đi cùng vân gỗ sồi xám và ghế da kem ấm để giữ trọn sự tập trung lẫn đẳng cấp tiếp đón đối tác.</p><h2>Chi tiết kỹ thuật hoàn thiện</h2><ul><li><strong>Hệ tủ hậu đối xứng kịch trần:</strong> Kết hợp nan lam đứng và dải đèn LED 3000K giấu rãnh tôn vinh vật phẩm trưng bày.</li><li><strong>Bàn lãnh đạo khối Monolith:</strong> Mặt bàn liền khối vát cạnh tinh gọn kèm tủ phụ tích hợp giấu dây điện thông minh.</li><li><strong>Trần phẳng kết hợp khe LED hình học:</strong> Phân bổ độ rọi đồng đều, không gây chói màn hình máy tính.</li></ul>',
    seoTitle: 'Thiết Kế Phòng Giám Đốc Tông Xám Gỗ Đương Đại | PH_47',
    seoDescription:
      'Dự án thiết kế thi công văn phòng giám đốc 48m² phong cách hiện đại với bàn Monolith xám đá, hệ tủ âm tường đèn LED hắt ấm và ghế da kem từ PH_47 DESIGN.',
    createdAt: BASE_TS + 2000,
    updatedAt: BASE_TS + 2000,
  },
  {
    id: 'PRJ-04',
    title: 'Phòng Ngủ Master Ốp Lam Gỗ Nâu Đà & Đá Vân Mây',
    slug: 'phong-ngu-master-op-lam-go-da-van-may',
    categoryId: 'PCAT-CANHO',
    categoryName: 'Nội thất Căn hộ & Phòng ngủ',
    categorySlug: 'noi-that-can-ho',
    style: 'Modern Luxury Warm',
    area: '36 m²',
    location: 'Phú Yên',
    year: '2026',
    scale: 'Thiết kế & Thi công Nội thất',
    featured: true,
    status: 'published',
    sortOrder: 4,
    coverImage: '/images/project-master-bedroom.webp',
    coverAlt: 'Phòng ngủ Master sang trọng với vách TV lam gỗ nâu đà, đá vân mây và ban công lớn PH_47 DESIGN',
    images: [
      {
        url: '/images/project-master-bedroom.webp',
        alt: 'Vách TV phòng ngủ Master phối lam gỗ ấm, tấm đá marble vân mây và nẹp đồng tinh tế',
      },
    ],
    summary:
      'Tổ hợp nghỉ dưỡng riêng tư cân bằng giữa chất liệu lam gỗ nâu đà ấm áp, đá vân mây trung tính, gương trà nẹp đồng và cửa kính rộng mở ra ban công.',
    descriptionHtml:
      '<p>Lấy cảm hứng từ các phòng suite khách sạn 5 sao, phòng ngủ Master do <strong>PH_47 DESIGN</strong> thực hiện tập trung vào xúc giác vật liệu và kịch bản chiếu sáng thư giãn trước giờ nghỉ ngơi.</p><h2>Nghệ thuật phối vật liệu 3 lớp</h2><ul><li><strong>Vách TV đa chất liệu:</strong> Lam gỗ nâu đà dọc tạo cảm giác trần cao, kết hợp mảng đá marble xám kem và gương trà viền đồng mảnh.</li><li><strong>Hệ bàn phấn &amp; kệ TV treo liền mạch:</strong> Giữ mặt sàn thông thoáng, tối ưu diện tích di chuyển quanh giường ngủ.</li><li><strong>Rèm hai lớp tông kem:</strong> Điều tiết ánh sáng tự nhiên dịu nhẹ từ ban công lớn vào phòng.</li></ul>',
    seoTitle: 'Phòng Ngủ Master Ốp Lam Gỗ & Đá Vân Mây | PH_47 DESIGN',
    seoDescription:
      'Mẫu thiết kế nội thất phòng ngủ Master 36m² đẳng cấp với vách ốp lam gỗ nâu đà, đá marble vân mây, gương trà nẹp đồng và ánh sáng ấm bởi PH_47 DESIGN.',
    createdAt: BASE_TS + 3000,
    updatedAt: BASE_TS + 3000,
  },
]

export const SEED_PRODUCTS = [
  {
    id: 'PRD-01',
    sku: 'PH47-DESK-01',
    name: 'Bàn Giám Đốc Kiến Trúc Khối Monolith Xám Đá',
    slug: 'ban-giam-doc-monolith-xam-da',
    categoryId: 'PRCAT-VANPHONG',
    categoryName: 'Nội thất Văn phòng Lãnh đạo',
    categorySlug: 'noi-that-van-phong-lanh-dao',
    price: 24500000,
    priceText: '24.500.000 ₫',
    dimensions: 'D2400 × R950 × C750 mm (Tùy chỉnh theo phòng)',
    material: 'MDF lõi xanh chống ẩm An Cường phủ Laminate vân đá xám mờ, nẹp chỉ liền khối, hộp điện âm nắp nhôm',
    colorTone: 'Xám Đá Khói / Nâu Đà',
    warranty: 'Bảo hành kết cấu 36 tháng — Bảo trì trọn đời',
    inStock: true,
    featured: true,
    status: 'published',
    sortOrder: 1,
    coverImage: '/images/project-manager-office.webp',
    coverAlt: 'Bàn giám đốc khối Monolith màu xám đá hiện đại sản xuất may đo bởi PH_47 DESIGN',
    images: [
      {
        url: '/images/project-manager-office.webp',
        alt: 'Bàn giám đốc khối Monolith màu xám đá kèm tủ phụ chữ L tinh gọn',
      },
    ],
    summary:
      'Thiết kế khối kiến trúc Monolith tối giản kèm tủ phụ liền hông giấu hoàn toàn dây dẫn, sắc xám đá mờ chống bám vân tay chuẩn phòng lãnh đạo.',
    descriptionHtml:
      '<p><strong>Bàn Giám Đốc Khối Monolith Xám Đá</strong> được đội ngũ kiến trúc sư PH_47 DESIGN thiết kế riêng tỷ lệ công thái học và gia công CNC chính xác từng góc vát 45 độ.</p><ul><li>Tích hợp tủ phụ đa ngăn khóa điện tử hoặc khóa cơ âm bên hông.</li><li>Bề mặt chống trầy xước, dễ vệ sinh, không phản quang dưới đèn trần.</li><li>Nhận đo đạc trực tiếp và phối màu đồng bộ với hệ tủ hậu văn phòng.</li></ul>',
    seoTitle: 'Bàn Giám Đốc Khối Monolith Xám Đá May Đo | PH_47 DESIGN',
    seoDescription:
      'Bàn giám đốc kiến trúc khối Monolith màu xám đá mờ kèm tủ phụ tích hợp giấu dây điện thông minh, gia công may đo sắc nét tại xưởng PH_47 DESIGN.',
    createdAt: BASE_TS,
    updatedAt: BASE_TS,
  },
  {
    id: 'PRD-02',
    sku: 'PH47-CAB-02',
    name: 'Hệ Tủ Sách Âm Tường Đèn LED Hắt Ấm May Đo',
    slug: 'he-tu-sach-am-tuong-den-led-may-do',
    categoryId: 'PRCAT-VANPHONG',
    categoryName: 'Nội thất Văn phòng Lãnh đạo',
    categorySlug: 'noi-that-van-phong-lanh-dao',
    price: 0,
    priceText: 'Từ 4.800.000 ₫ / m²',
    dimensions: 'Đo đạc kịch trần theo thực tế công trình',
    material: 'Gỗ công nghiệp lõi xanh phủ Melamine vân gỗ xám ấm, thanh nhôm định hình LED 3000K cảm biến chạm',
    colorTone: 'Xám Gỗ Ấm / Ánh sáng 3000K',
    warranty: 'Bảo hành 36 tháng — LED & phụ kiện 24 tháng',
    inStock: true,
    featured: true,
    status: 'published',
    sortOrder: 2,
    coverImage: '/images/project-manager-office.webp',
    coverAlt: 'Hệ tủ sách âm tường vân gỗ xám tích hợp nan lam và đèn LED hắt ấm PH_47 DESIGN',
    images: [
      {
        url: '/images/project-manager-office.webp',
        alt: 'Hệ tủ sách hậu kịch trần đối xứng có đèn LED 3000K giấu rãnh thanh nhôm',
      },
    ],
    summary:
      'Hệ tủ trưng bày kịch trần bố cục đối xứng, phối hậu lam sóng đứng và hệ đèn LED 3000K âm đợt gỗ mang lại chiều sâu kiến trúc ấn tượng.',
    descriptionHtml:
      '<p>Giải pháp lưu trữ kết hợp mảng tường điểm nhấn cho phòng làm việc giám đốc hoặc phòng khách lớn. Toàn bộ dây nguồn và bộ chuyển nguồn LED được giấu âm kỹ thuật, dễ dàng bảo trì về sau.</p>',
    seoTitle: 'Hệ Tủ Sách Âm Tường Đèn LED Hắt Ấm May Đo | PH_47',
    seoDescription:
      'Thi công hệ tủ sách âm tường kịch trần vân gỗ xám tích hợp đèn LED 3000K âm rãnh nhôm, sản xuất may đo chuẩn từng milimet tại PH_47 DESIGN.',
    createdAt: BASE_TS + 1000,
    updatedAt: BASE_TS + 1000,
  },
  {
    id: 'PRD-03',
    sku: 'PH47-WALL-03',
    name: 'Vách Ốp TV Lam Gỗ Nâu Đà Kết Hợp Đá Marble',
    slug: 'vach-op-tv-lam-go-ket-hop-da-marble',
    categoryId: 'PRCAT-OPVACH',
    categoryName: 'Vách Ốp & Hạng mục Kiến trúc',
    categorySlug: 'vach-op-hang-muc-kien-truc',
    price: 0,
    priceText: 'Từ 2.650.000 ₫ / m²',
    dimensions: 'Thiết kế theo chiều rộng vách phòng ngủ / phòng khách',
    material: 'Lam gỗ phủ Veneer óc chó / sồi nâu đà, tấm đá nung kết vân mây khổ lớn, nẹp inox mạ PVD đồng xước',
    colorTone: 'Nâu Đà / Kem Vân Mây / Đồng',
    warranty: 'Bảo hành thi công 36 tháng',
    inStock: true,
    featured: true,
    status: 'published',
    sortOrder: 3,
    coverImage: '/images/project-master-bedroom.webp',
    coverAlt: 'Vách ốp TV lam gỗ nâu đà kết hợp đá vân mây và nẹp đồng tinh tế bởi PH_47 DESIGN',
    images: [
      {
        url: '/images/project-master-bedroom.webp',
        alt: 'Chi tiết vách ốp TV phòng ngủ Master phối lam gỗ đứng, đá marble và gương trà',
      },
    ],
    summary:
      'Tổ hợp vách ốp đa chất liệu gồm lam gỗ nâu đà, mảng đá vân mây trung tính, nẹp đồng PVD và khe LED gián tiếp nâng tầm không gian phòng ngủ hoặc phòng khách.',
    descriptionHtml:
      '<p>Sự chuyển tiếp mượt mà giữa độ ấm của lam gỗ đứng và nét mát lạnh sang trọng của đá vân mây giúp bức tường TV trở thành một tác phẩm kiến trúc hoàn chỉnh thay vì mảng tường phẳng đơn điệu.</p>',
    seoTitle: 'Vách Ốp TV Lam Gỗ Nâu Đà & Đá Marble | PH_47 DESIGN',
    seoDescription:
      'Thiết kế thi công vách ốp TV lam gỗ nâu đà kết hợp đá marble vân mây, nẹp đồng PVD và đèn LED hắt gián tiếp cao cấp tại PH_47 DESIGN.',
    createdAt: BASE_TS + 2000,
    updatedAt: BASE_TS + 2000,
  },
  {
    id: 'PRD-04',
    sku: 'PH47-ISLAND-04',
    name: 'Đảo Bếp Đá Nung Kết Kem Vân Mây Liền Bàn Ăn',
    slug: 'dao-bep-da-nung-ket-kem-van-may',
    categoryId: 'PRCAT-NOITHATGO',
    categoryName: 'Nội thất Phòng khách & Bếp',
    categorySlug: 'noi-that-phong-khach-bep',
    price: 36800000,
    priceText: '36.800.000 ₫',
    dimensions: 'Tổng dài 3200 × R850 × C750/860 mm (Bàn ăn 6–8 ghế)',
    material: 'Đá nung kết Sintered Stone chống ố chống nhiệt ghép vát 45°, khung thùng gỗ chống ẩm, ghế ăn bọc da kem microfiber',
    colorTone: 'Kem Đá Travertine / Xám Nhạt',
    warranty: 'Bảo hành mặt đá & kết cấu 36 tháng',
    inStock: true,
    featured: true,
    status: 'published',
    sortOrder: 4,
    coverImage: '/images/project-modern-kitchen-living.webp',
    coverAlt: 'Đảo bếp đá nung kết tông kem vân mây liền bàn ăn 6 ghế tối giản PH_47 DESIGN',
    images: [
      {
        url: '/images/project-modern-kitchen-living.webp',
        alt: 'Đảo bếp đá kem ghép vát tinh xảo kết nối liền mạch bàn ăn hiện đại',
      },
    ],
    summary:
      'Thiết kế đảo bếp 2 cao độ tích hợp bàn ăn liền khối giúp tiết kiệm diện tích, tối ưu thao tác sơ chế và nâng tầm thẩm mỹ không gian bếp mở.',
    descriptionHtml:
      '<p>Đảo bếp liền bàn ăn là giải pháp chuẩn mực cho nhà phố và căn hộ đương đại. Bề mặt đá nung kết chịu lực, không thấm nước cà phê hay dầu mỡ, giữ vẻ đẹp kem sáng suốt nhiều năm sử dụng.</p>',
    seoTitle: 'Đảo Bếp Đá Nung Kết Kem Liền Bàn Ăn | PH_47 DESIGN',
    seoDescription:
      'Đảo bếp đá nung kết màu kem vân mây ghép vát 45° liền khối bàn ăn 6–8 ghế, chống ố chống nhiệt, thiết kế may đo bởi PH_47 DESIGN.',
    createdAt: BASE_TS + 3000,
    updatedAt: BASE_TS + 3000,
  },
  {
    id: 'PRD-05',
    sku: 'PH47-KIT-05',
    name: 'Hệ Tủ Bếp Chữ L Acrylic Bóng Gương Xám Đà',
    slug: 'he-tu-bep-chu-l-acrylic-xam-da',
    categoryId: 'PRCAT-NOITHATGO',
    categoryName: 'Nội thất Phòng khách & Bếp',
    categorySlug: 'noi-that-phong-khach-bep',
    price: 0,
    priceText: 'Từ 6.900.000 ₫ / mét dài',
    dimensions: 'Đo vẽ 3D theo hiện trạng bếp thực tế',
    material: 'Thùng tủ Picomat chống nước (tủ dưới) + MDF lõi xanh chống ẩm, cánh Acrylic No-Line xám đà, mặt đá bếp vân mây',
    colorTone: 'Xám Đà (Warm Taupe) / Trắng Kem',
    warranty: 'Bảo hành tủ bếp 36 tháng — Phụ kiện chính hãng',
    inStock: true,
    featured: false,
    status: 'published',
    sortOrder: 5,
    coverImage: '/images/project-modern-kitchen-living.webp',
    coverAlt: 'Hệ tủ bếp chữ L cánh Acrylic không đường line tông xám đà hiện đại PH_47 DESIGN',
    images: [
      {
        url: '/images/project-modern-kitchen-living.webp',
        alt: 'Tủ bếp chữ L màu xám đà kết hợp đá ốp tường vân mây sáng sạch',
      },
    ],
    summary:
      'Tủ bếp chữ L tông xám đà sang trọng với cánh Acrylic không đường line chống ẩm mốc, kết hợp ốp tường đá vân mây liền khổ dễ lau chùi.',
    descriptionHtml:
      '<p>Tông xám đà trung tính giúp khu vực bếp luôn sạch sẽ, tinh tế và dễ phối với mọi thiết bị bếp âm tủ hiện đại (bếp từ, lò nướng, máy rửa chén).</p>',
    seoTitle: 'Hệ Tủ Bếp Chữ L Acrylic Xám Đà Cao Cấp | PH_47 DESIGN',
    seoDescription:
      'Thi công hệ tủ bếp chữ L cánh Acrylic không đường line tông xám đà chống nước tuyệt đối, thiết kế chuẩn công năng bếp Việt bởi PH_47 DESIGN.',
    createdAt: BASE_TS + 4000,
    updatedAt: BASE_TS + 4000,
  },
  {
    id: 'PRD-06',
    sku: 'PH47-STAIR-06',
    name: 'Cầu Thang Kính Cường Lực Khung Thép & Tủ Rượu Gầm',
    slug: 'cau-thang-kinh-cuong-luc-khung-thep',
    categoryId: 'PRCAT-OPVACH',
    categoryName: 'Vách Ốp & Hạng mục Kiến trúc',
    categorySlug: 'vach-op-hang-muc-kien-truc',
    price: 0,
    priceText: 'Liên hệ khảo sát & báo giá',
    dimensions: 'Thiết kế đồng bộ kết cấu nhà phố & biệt thự',
    material: 'Kính cường lực 12mm màu trà/xám khói, tay vịn hợp kim sơn tĩnh điện tối màu, hệ tủ rượu kính khung nhôm tích hợp LED',
    colorTone: 'Xám Khói / Đen Mờ / Kem Đá',
    warranty: 'Bảo hành kết cấu 36 tháng',
    inStock: true,
    featured: false,
    status: 'published',
    sortOrder: 6,
    coverImage: '/images/project-modern-kitchen-living.webp',
    coverAlt: 'Cầu thang kính cường lực màu khói khung tối tích hợp tủ rượu âm gầm tại PH_47 DESIGN',
    images: [
      {
        url: '/images/project-modern-kitchen-living.webp',
        alt: 'Góc nhìn cầu thang kính cường lực kết hợp tủ rượu trưng bày dưới gầm cầu thang',
      },
    ],
    summary:
      'Biến nút giao thông cầu thang thành điểm nhấn kiến trúc thanh thoát với lan can kính khói cường lực và hệ tủ rượu kính đèn LED dưới gầm.',
    descriptionHtml:
      '<p>Thay vì bỏ trống phần gầm cầu thang tối màu, giải pháp kết hợp lan can kính cường lực và tủ trưng bày cánh kính khung nhôm giúp không gian nhà phố vừa rộng mở vừa tối đa hóa công năng lưu trữ.</p>',
    seoTitle: 'Cầu Thang Kính Khung Thép Kèm Tủ Rượu Gầm | PH_47',
    seoDescription:
      'Thiết kế thi công cầu thang kính cường lực màu khói khung thép tối giản kết hợp hệ tủ rượu cánh kính đèn LED âm gầm tinh tế bởi PH_47 DESIGN.',
    createdAt: BASE_TS + 5000,
    updatedAt: BASE_TS + 5000,
  },
]

export const SEED_BLOG_CATEGORIES = [
  {
    ID: 'CAT-CAMNANG',
    Name: 'Cẩm nang Kiến trúc',
    Slug: 'cam-nang-kien-truc',
    Description:
      'Kiến thức chuyên sâu về thiết kế kiến trúc biệt thự, nhà phố, quy trình thi công, vật liệu bền vững và dự toán chi phí từ đội ngũ PH_47 DESIGN.',
    Order: 1,
    Updated_at: BASE_TS,
  },
  {
    ID: 'CAT-NOITHAT',
    Name: 'Xu hướng Nội thất',
    Slug: 'xu-huong-noi-that',
    Description:
      'Giải pháp phối màu nội thất xám – đà – kem, thiết kế văn phòng lãnh đạo, không gian bếp ăn và đồ gỗ may đo thẩm mỹ đương đại.',
    Order: 2,
    Updated_at: BASE_TS,
  },
]

export const SEED_BLOG_POSTS = [
  {
    ID: 'POST-SEO01',
    Sort_order: 1,
    Title: 'Thiết kế nội thất tông xám kem: Công thức phối màu xám – đà – kem chuẩn sang',
    Slug: 'thiet-ke-noi-that-tong-xam-kem',
    Category_ID: 'CAT-CAMNANG',
    Category_Name: 'Cẩm nang Kiến trúc',
    Category_Slug: 'cam-nang-kien-truc',
    Tags: 'thiết kế nội thất tông xám kem, bảng màu xám đà kem, nội thất tối giản ấm áp, vật liệu kiến trúc',
    Excerpt:
      'Bí quyết phối tỷ lệ 60-30-10 giữa nền kem đá, xám trung tính và điểm nhấn nâu đà ấm áp giúp không gian sống sang trọng, bền thẩm mỹ suốt nhiều thập kỷ.',
    Content_HTML: `<p><strong>Thiết kế nội thất tông xám kem</strong> là nghệ thuật cân bằng giữa sắc xám đá tĩnh tại, nền kem ấm áp và các mảng nâu đà tự nhiên của gỗ. Công thức tỷ lệ chuẩn 60% kem sáng, 30% xám trung tính và 10% vật liệu điểm nhấn giúp ngôi nhà rộng thoáng, sang trọng mà không bao giờ gây cảm giác lạnh lẽo.</p>

<p>Khác với những bảng màu chạy theo trào lưu ngắn hạn, sắc độ xám – đà – kem lấy cảm hứng trực tiếp từ đá travertine, bê tông mài và gỗ sồi tự nhiên. Đây cũng là ngôn ngữ thẩm mỹ chủ đạo trong nhiều <a href="/du-an" class="blog-link">dự án thiết kế kiến trúc tại PH_47 DESIGN</a> nhờ khả năng giữ trọn vẻ thanh lịch sau hàng chục năm sử dụng.</p>

<h2>Vì sao thiết kế nội thất tông xám kem trở thành chuẩn mực kiến trúc đương đại?</h2>

<p>Một không gian sống đáng giá cần mang lại sự thư thái cho thị giác ngay khi gia chủ bước qua ngưỡng cửa. Nền kem đá giúp khuếch tán ánh sáng tự nhiên mềm mại hơn hẳn sơn trắng thuần, tránh hiện tượng chói gắt vào buổi trưa nắng ở khí hậu nhiệt đới Việt Nam.</p>

<p>Trong khi đó, sắc xám ghi và xám đà đóng vai trò làm nền trung tính nâng đỡ các đường nét nội thất, tranh treo tường và ánh sáng đèn LED 3000K. Theo các nghiên cứu về tâm lý màu sắc không gian sống được công bố trên <a href="https://www.archdaily.com" target="_blank" rel="noopener noreferrer">ArchDaily</a>, các gam trung tính ấm giúp giảm căng thẳng thị giác và cải thiện chất lượng nghỉ ngơi rõ rệt.</p>

<blockquote>Mẹo kiến trúc sư PH_47 DESIGN: Đừng chọn màu xám pha ánh xanh lạnh cho phòng khách ít nắng. Hãy ưu tiên xám ấm (Warm Greige) pha chút sắc nâu đà để không gian luôn có chiều sâu và sức sống vào cả ban ngày lẫn buổi tối.</blockquote>

<h2>Công thức tỷ lệ vàng 60–30–10 và bảng phối vật liệu thực tế</h2>

<p>Để ứng dụng thành công phong cách này mà không bị nhạt nhòa, kiến trúc sư phải kiểm soát đồng thời cả sắc độ màu lẫn độ nhám bề mặt vật liệu. Sự tương phản giữa đá vân mây bóng nhẹ, vải bọc nỉ thô và gỗ vân mờ tạo nên cảm giác cao cấp ngay khi chạm tay vào.</p>

<table>
  <thead>
    <tr>
      <th>Tỷ lệ</th>
      <th>Nhóm sắc độ</th>
      <th>Bề mặt ứng dụng chính</th>
      <th>Vật liệu gợi ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>60% Nền chủ đạo</strong></td>
      <td>Kem đá (Warm Alabaster)</td>
      <td>Tường sơn, trần phẳng, gạch lát nền, rèm voan</td>
      <td>Sơn hiệu ứng mờ, đá nung kết vân mây kem, vải linen</td>
    </tr>
    <tr>
      <td><strong>30% Khối trung gian</strong></td>
      <td>Xám đá &amp; Xám đà (Greige)</td>
      <td>Hệ tủ bếp, sofa lớn, vách ốp, cửa thông phòng</td>
      <td>Acrylic xám đà mờ, gỗ Laminate vân đá, da microfiber</td>
    </tr>
    <tr>
      <td><strong>10% Điểm nhấn sâu</strong></td>
      <td>Nâu gỗ đà, Đồng xước &amp; Navy than</td>
      <td>Lam gỗ ốp TV, khung cửa kính, tay nắm, đèn thả</td>
      <td>Gỗ sồi/óc chó nâu đà, inox mạ PVD đồng, kính khói</td>
    </tr>
  </tbody>
</table>

<h2>Ứng dụng bảng màu xám – đà – kem cho từng không gian chức năng</h2>

<h3>1. Phòng khách và bếp ăn liên thông</h3>

<p>Ở khu vực sinh hoạt chung, nên đặt nền gạch khổ lớn màu kem vân mây làm sàn xuyên suốt để nối liền phòng khách với bếp ăn. Bạn có thể tham khảo mẫu <a href="/du-an/khong-gian-phong-khach-bep-an-xam-kem" class="blog-link">nhà phố phòng khách bếp xám kem</a> kết hợp <a href="/san-pham/dao-bep-da-nung-ket-kem-van-may" class="blog-link">đảo bếp đá nung kết liền bàn ăn</a> và hệ tủ bếp chữ L màu xám đà sạch sẽ.</p>

<h3>2. Phòng ngủ Master thư giãn</h3>

<p>Với phòng ngủ, tăng tỷ lệ gỗ nâu đà lên khoảng 20% thông qua mảng lam gỗ ốp vách TV hoặc vách đầu giường bọc nỉ kem xám. Kết hợp thêm rèm hai lớp và khe đèn LED hắt trần nhiệt độ màu 2700K–3000K sẽ tái tạo đúng không khí nghỉ dưỡng của khách sạn 5 sao.</p>

<h3>3. Văn phòng làm việc và phòng giám đốc</h3>

<p>Phòng làm việc lãnh đạo lại ưu tiên sắc xám đá nhiều hơn một chút để tạo cảm giác điềm tĩnh, tập trung và dứt khoát. Chi tiết cách phối bàn Monolith và tủ hậu đèn LED được phân tích sâu tại bài viết <a href="/blog/noi-that-van-phong-giam-doc" class="blog-link">bố trí nội thất văn phòng giám đốc hiện đại</a>.</p>

<h2>5 sai lầm cần tránh khi tự phối màu xám – kem tại nhà</h2>

<p>Nhiều chủ nhà tự chọn vật liệu theo cảm tính thường gặp tình trạng thực tế bàn giao bị xỉn màu hoặc thiếu điểm tựa thị giác. Trước khi chốt bảng mẫu vật liệu (Material Board), hãy kiểm tra kỹ 5 nguyên tắc sau:</p>

<ul>
  <li><strong>Lệch nhiệt độ ánh sáng:</strong> Dùng đèn trắng 6500K sẽ biến tường màu kem ấm thành xám tái kém sang; luôn ưu tiên đèn 3000K–4000K có chỉ số hoàn màu CRI ≥ 90.</li>
  <li><strong>Thiếu màu tối neo không gian:</strong> Nếu toàn bộ nhà chỉ có kem và xám nhạt, không gian sẽ bị trôi; cần thêm khung cửa nhôm tối màu, kính khói hoặc đá tối làm điểm neo.</li>
  <li><strong>Bỏ qua thử mẫu dưới ánh sáng thật:</strong> Luôn mang tấm mẫu gỗ, đá và vải ra đặt đúng hướng nắng của công trình trước khi sản xuất hàng loạt.</li>
  <li><strong>Quá nhiều bề mặt bóng gương:</strong> Chỉ nên dùng độ bóng nhẹ ở đá sàn hoặc cánh tủ bếp; tường và rèm cần bề mặt lì để giữ sự tĩnh tại.</li>
  <li><strong>Phối phụ kiện rời rạc:</strong> Hãy chọn đồng bộ toàn bộ tay nắm, nẹp vách và khung đèn theo một tông kim loại duy nhất như đồng xước hoặc đen mờ.</li>
</ul>

<h2>Quy trình triển khai nội thất chuẩn bản vẽ tại PH_47 DESIGN</h2>

<p>Để sản phẩm bàn giao đạt độ khớp gần như tuyệt đối với phối cảnh 3D, mọi công trình đều đi qua quy trình 4 bước khép kín: khảo sát đo đạc laser, chốt bảng vật liệu mẫu thực tế, sản xuất CNC tại xưởng và lắp đặt giám sát tác giả trực tiếp.</p>

<p>Nếu bạn đang chuẩn bị xây mới hoặc cải tạo căn hộ, hãy khám phá thêm bộ <a href="/san-pham" class="blog-link">sản phẩm nội thất may đo PH_47 DESIGN</a> hoặc gửi yêu cầu tại trang <a href="/lien-he" class="blog-link">tư vấn thiết kế miễn phí</a> để kiến trúc sư lên phương án mặt bằng và dự toán chi tiết theo diện tích thực tế.</p>`,
    Featured_Image: '/images/project-modern-kitchen-living.webp',
    Featured_Alt: 'Thiết kế nội thất tông xám kem kết hợp đảo bếp đá vân mây và tủ bếp xám đà tại PH_47 DESIGN',
    Status: 'published',
    Author: 'KTS. Đ. Phương',
    Author_Role: 'Kiến trúc sư Chủ trì — PH_47 DESIGN',
    Author_Bio:
      'Hơn 8 năm kinh nghiệm thiết kế và chủ trì thi công hơn 120 công trình biệt thự, nhà phố và nội thất may đo cao cấp theo trường phái kiến trúc đương đại tối giản.',
    Author_Avatar: '',
    FAQ_Items: [
      {
        q: 'Thiết kế nội thất tông xám kem có phù hợp với nhà phố diện tích nhỏ không?',
        a: 'Rất phù hợp. Khi áp dụng tỷ lệ 60% kem sáng làm nền tường và sàn, không gian nhà phố 4–5m ngang sẽ có cảm giác rộng và sáng hơn rõ rệt, đồng thời sắc xám đà ở hệ tủ giúp không gian gọn gàng và sạch sẽ lâu dài.',
      },
      {
        q: 'Nên chọn ánh sáng đèn nhiệt độ màu bao nhiêu cho nội thất xám – đà – kem?',
        a: 'Nhiệt độ màu lý tưởng nhất là 3000K (vàng ấm) cho phòng ngủ, khu vực ăn uống và 4000K (trung tính tự nhiên) cho phòng khách, bếp nấu và bàn làm việc. Nên chọn đèn có chỉ số hoàn màu CRI từ 90 trở lên để màu gỗ và đá lên đúng sắc độ.',
      },
      {
        q: 'Chi phí thi công nội thất trọn gói tông xám kem khoảng bao nhiêu?',
        a: 'Tùy theo loại vật liệu (MDF lõi xanh phủ Melamine/Acrylic hay gỗ tự nhiên, đá nung kết khổ lớn), chi phí thi công nội thất trọn gói thường dao động từ 4,5 đến 8,5 triệu đồng/m² sàn. PH_47 DESIGN luôn bóc tách báo giá chi tiết từng hạng mục trước khi ký hợp đồng.',
      },
      {
        q: 'Làm sao để giữ đồ nội thất màu kem luôn sạch và không bị ố vàng?',
        a: 'Bí quyết nằm ở chọn đúng bề mặt vật liệu: mặt bếp và đảo bếp dùng đá nung kết chống thấm, sofa ưu tiên da microfiber hoặc vải dệt chống bám bẩn công nghệ mới, và tường sử dụng sơn lau chùi cao cấp bóng mờ.',
      },
    ],
    References:
      'ArchDaily — Interior Color & Materiality Research | https://www.archdaily.com\nBộ Xây dựng Việt Nam — Quy chuẩn kỹ thuật Quốc gia về Nhà ở | https://moc.gov.vn\nDanh mục Dự án Kiến trúc PH_47 DESIGN | /du-an',
    Focus_Keyword: 'thiết kế nội thất tông xám kem',
    SEO_Title: 'Thiết kế nội thất tông xám kem chuẩn sang | PH_47 DESIGN',
    SEO_Description:
      'Hướng dẫn thiết kế nội thất tông xám kem kết hợp màu đà ấm áp, công thức phối vật liệu gỗ đá chuẩn kiến trúc và báo giá thi công tại PH_47 DESIGN.',
    Canonical_URL: '',
    Robots: 'index, follow',
    TOC_Enabled: true,
    TOC_Max_Level: 3,
    TOC_Default_Open: true,
    TOC_Title: 'Mục lục bài viết',
    Pinned: true,
    SEO_Score: 100,
    Created_at: BASE_TS,
    Updated_at: BASE_TS,
    Published_at: BASE_TS,
  },
  {
    ID: 'POST-SEO02',
    Sort_order: 2,
    Title: 'Thiết kế biệt thự tân cổ điển 3 tầng: Tỷ lệ mặt tiền, công năng & dự toán',
    Slug: 'thiet-ke-biet-thu-tan-co-dien',
    Category_ID: 'CAT-CAMNANG',
    Category_Name: 'Cẩm nang Kiến trúc',
    Category_Slug: 'cam-nang-kien-truc',
    Tags: 'thiết kế biệt thự tân cổ điển, biệt thự 3 tầng đẹp, kiến trúc tân cổ điển đương đại, chi phí xây biệt thự',
    Excerpt:
      'Toàn bộ kinh nghiệm thiết kế biệt thự tân cổ điển 3 tầng bền vững theo thời gian: cách chọn tỷ lệ thức cột, tiết chế phào chỉ, bố trí công năng và dự trù ngân sách.',
    Content_HTML: `<p><strong>Thiết kế biệt thự tân cổ điển</strong> đương đại là sự chắt lọc những tỷ lệ đăng đối chuẩn mực của kiến trúc cổ điển châu Âu, kết hợp công năng mở thoáng đãng cho gia đình hiện đại. Thay vì đắp phù điêu dày đặc gây nặng nề, xu hướng hiện nay ưu tiên phào chỉ sắc nét, sơn tường trắng kem và hệ cửa kính lớn đón gió trời.</p>

<p>Qua thực tế triển khai nhiều công trình như mẫu <a href="/du-an/biet-thu-tan-co-dien-3-tang-mai-kinh" class="blog-link">biệt thự tân cổ điển 3 tầng mái kính sân thượng</a>, đội ngũ <strong>PH_47 DESIGN</strong> đúc kết những tiêu chuẩn kỹ thuật quan trọng giúp gia chủ sở hữu ngôi nhà bề thế mà vẫn tối ưu chi phí đầu tư.</p>

<h2>Nguyên tắc vàng trong thiết kế biệt thự tân cổ điển chuẩn tỷ lệ</h2>

<p>Điểm phân biệt một công trình tân cổ điển đẳng cấp với mẫu nhà đắp chỉ rườm rà nằm ở <strong>tỷ lệ hình khối tổng thể</strong>. Ngay từ bước lên phương án mặt đứng, kiến trúc sư phải tính toán chính xác chiều cao từng tầng, độ vươn của sảnh đón và kích thước cột trụ theo quy luật chia nhịp rõ ràng.</p>

<p>Các thông số về mật độ xây dựng, khoảng lùi ranh giới đất và chiều cao tầng luôn cần tuân thủ nghiêm ngặt Quy chuẩn kỹ thuật quốc gia về quy hoạch xây dựng ban hành bởi <a href="https://moc.gov.vn" target="_blank" rel="noopener noreferrer">Bộ Xây dựng Việt Nam</a> nhằm bảo đảm hồ sơ xin phép xây dựng thuận lợi ngay từ đầu.</p>

<h3>1. Tiết chế phào chỉ, tôn vinh đường nét kiến trúc</h3>

<p>Thay cho hoa văn cuộn xoắn dễ bám bụi rêu mốc dưới thời tiết mưa nắng Việt Nam, nên sử dụng hệ chỉ kẻ ngang thân tường, đầu cột vuông tối giản và gờ mái rõ khối. Các chi tiết này tạo bóng đổ cực kỳ sắc nét dưới nắng ban ngày lẫn ánh đèn rọi cột ban đêm.</p>

<h3>2. Phối màu ngoại thất bền bỉ 15–20 năm</h3>

<p>Tông trắng kem kết hợp đá granite tối màu ở bậc tam cấp và lan can sắt mỹ thuật sơn tĩnh điện đen mờ mang lại độ tương phản sang trọng vượt thời gian. Bên trong nhà có thể nối tiếp ngôn ngữ thanh lịch bằng <a href="/blog/thiet-ke-noi-that-tong-xam-kem" class="blog-link">thiết kế nội thất tông xám kem</a> ấm áp.</p>

<h2>Bố trí công năng khoa học cho biệt thự 3 tầng</h2>

<p>Với tổng diện tích sàn khoảng 300–400m², biệt thự 3 tầng đủ rộng để tách biệt rõ ràng không gian tiếp khách trang trọng với khu nghỉ ngơi riêng tư của từng thành viên, đồng thời vẫn có sân vườn và mảng xanh thư giãn trên cao.</p>

<table>
  <thead>
    <tr>
      <th>Tầng</th>
      <th>Phân khu chức năng chính</th>
      <th>Lưu ý kiến trúc &amp; thông gió</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tầng 1 (Trệt)</strong></td>
      <td>Sảnh đón, phòng khách lớn, bếp ăn, 1 phòng ngủ người lớn tuổi, WC chung</td>
      <td>Nâng cốt nền tối thiểu 45–75cm (3–5 bậc tam cấp), mở cửa phụ nối sân vườn sau</td>
    </tr>
    <tr>
      <td><strong>Tầng 2</strong></td>
      <td>1 phòng ngủ Master có phòng thay đồ, 2 phòng ngủ con, sinh hoạt chung</td>
      <td>Ưu tiên ban công rộng và cửa sổ 2 mặt thoáng để giảm phụ thuộc điều hòa</td>
    </tr>
    <tr>
      <td><strong>Tầng 3</strong></td>
      <td>Phòng thờ trang nghiêm, phòng làm việc/gym, sân phơi, vườn sân thượng mái kính</td>
      <td>Xử lý chống thấm sàn mái 2 lớp và dùng kính cường lực dán an toàn cách nhiệt</td>
    </tr>
  </tbody>
</table>

<h2>Kinh nghiệm kiểm soát chi phí xây dựng biệt thự tránh phát sinh</h2>

<p>Phát sinh ngân sách là nỗi lo lớn nhất khi xây dựng biệt thự, thường bắt nguồn từ việc thi công không có bản vẽ kỹ thuật đầy đủ hoặc thay đổi phương án giữa chừng. Để kiểm soát chặt dòng tiền, gia chủ cần chuẩn bị kỹ 4 đầu mục sau:</p>

<ul>
  <li><strong>Hoàn thiện hồ sơ kỹ thuật trước khi khởi công:</strong> Bộ hồ sơ chuẩn phải đủ kiến trúc, kết cấu, điện nước (MEP) và thiết kế nội thất 3D đồng bộ để tránh đục phá sửa chữa.</li>
  <li><strong>Khảo sát địa chất nền móng cẩn thận:</strong> Tính toán chính xác phương án móng băng hay móng cọc ép giúp đảm bảo an toàn kết cấu lâu dài mà không lãng phí thép bê tông.</li>
  <li><strong>Chọn vật liệu hoàn thiện theo gói rõ ràng:</strong> Chốt sớm chủng loại đá ốp sảnh, cửa nhôm kính, sơn ngoại thất chống thấm và thiết bị vệ sinh ngay từ bảng dự toán ban đầu.</li>
  <li><strong>Ký hợp đồng giám sát tác giả:</strong> Kiến trúc sư thiết kế trực tiếp kiểm tra các mốc quan trọng như định vị cột, đổ mái và đắp chỉ mặt tiền để bảo toàn đúng tỷ lệ bản vẽ.</li>
</ul>

<blockquote>Lời khuyên từ PH_47 DESIGN: Đừng tiết kiệm chi phí ở hạng mục chống thấm sân thượng, hệ cửa nhôm kính cách âm và hệ thống điện nước âm tường. Đây là ba thành phần quyết định sự bền vững và thoải mái suốt vòng đời công trình.</blockquote>

<h2>Dịch vụ thiết kế &amp; thi công biệt thự trọn gói tại PH_47 DESIGN</h2>

<p>Mỗi mảnh đất đều mang hướng nắng, hướng gió và câu chuyện riêng của gia đình. Tại <strong>PH_47 DESIGN</strong>, chúng tôi không sao chép rập khuôn mẫu có sẵn mà kiến tạo phương án độc bản tối ưu công năng, phong thủy khoa học và thẩm mỹ trường tồn.</p>

<p>Mời bạn xem thêm danh mục <a href="/du-an" class="blog-link">công trình biệt thự &amp; nhà phố thực tế</a> hoặc đặt lịch trao đổi trực tiếp qua trang <a href="/lien-he" class="blog-link">liên hệ tư vấn kiến trúc</a> để nhận bộ khái toán chi phí xây dựng sát thực tế nhất.</p>`,
    Featured_Image: '/images/project-neoclassical-villa.webp',
    Featured_Alt: 'Thiết kế biệt thự tân cổ điển 3 tầng mặt tiền trắng kem có sân thượng mái kính bởi PH_47 DESIGN',
    Status: 'published',
    Author: 'KTS. Đ. Phương',
    Author_Role: 'Kiến trúc sư Chủ trì — PH_47 DESIGN',
    Author_Bio:
      'Hơn 8 năm kinh nghiệm thiết kế và chủ trì thi công hơn 120 công trình biệt thự, nhà phố và nội thất may đo cao cấp theo trường phái kiến trúc đương đại tối giản.',
    Author_Avatar: '',
    FAQ_Items: [
      {
        q: 'Diện tích đất tối thiểu bao nhiêu để thiết kế biệt thự tân cổ điển 3 tầng đẹp?',
        a: 'Mặt tiền khu đất lý tưởng nên từ 8m trở lên với tổng diện tích đất từ 150–250m² để đủ khoảng lùi sân vườn, giúp khối kiến trúc tân cổ điển khoe trọn vẻ đăng đối và bề thế.',
      },
      {
        q: 'Thời gian thiết kế bộ hồ sơ biệt thự tân cổ điển mất bao lâu?',
        a: 'Thông thường quá trình từ khảo sát, lên mặt bằng công năng, phối cảnh 3D ngoại thất, triển khai hồ sơ kỹ thuật thi công và 3D nội thất hoàn chỉnh kéo dài khoảng 35–45 ngày làm việc.',
      },
      {
        q: 'Biệt thự tân cổ điển có nên làm mái kính sân thượng không?',
        a: 'Rất nên cân nhắc. Mái kính cường lực khung thép giúp tận dụng sân thượng làm không gian uống trà, trồng cây, che mưa nắng nhưng vẫn giữ ánh sáng tự nhiên và nét hiện đại thanh thoát cho mặt tiền.',
      },
      {
        q: 'Đơn giá thiết kế kiến trúc biệt thự tại PH_47 DESIGN được tính thế nào?',
        a: 'Đơn giá tính theo mét vuông tổng diện tích sàn xây dựng, đã bao gồm phối cảnh 3D, hồ sơ kết cấu, điện nước MEP và hỗ trợ giám sát tác giả. Khách hàng thi công trọn gói sẽ được ưu đãi giảm trực tiếp phí thiết kế.',
      },
    ],
    References:
      'Bộ Xây dựng Việt Nam — Quy chuẩn kỹ thuật Quốc gia về Quy hoạch Xây dựng | https://moc.gov.vn\nHội Kiến trúc sư Việt Nam — Tạp chí Kiến trúc | https://www.tapchikientruc.com.vn\nCông trình Biệt thự Tân Cổ Điển 3 Tầng PH_47 DESIGN | /du-an/biet-thu-tan-co-dien-3-tang-mai-kinh',
    Focus_Keyword: 'thiết kế biệt thự tân cổ điển',
    SEO_Title: 'Thiết kế biệt thự tân cổ điển 3 tầng chuẩn mực | PH_47',
    SEO_Description:
      'Kinh nghiệm thiết kế biệt thự tân cổ điển đẹp bền vững: tỷ lệ mặt tiền, phào chỉ tinh giản, bố trí công năng 3 tầng và dự toán chi phí từ PH_47 DESIGN.',
    Canonical_URL: '',
    Robots: 'index, follow',
    TOC_Enabled: true,
    TOC_Max_Level: 3,
    TOC_Default_Open: true,
    TOC_Title: 'Mục lục bài viết',
    Pinned: false,
    SEO_Score: 100,
    Created_at: BASE_TS + 1000,
    Updated_at: BASE_TS + 1000,
    Published_at: BASE_TS + 1000,
  },
  {
    ID: 'POST-SEO03',
    Sort_order: 3,
    Title: 'Nội thất văn phòng giám đốc hiện đại: Chuẩn bố cục, vật liệu & ánh sáng',
    Slug: 'noi-that-van-phong-giam-doc',
    Category_ID: 'CAT-NOITHAT',
    Category_Name: 'Xu hướng Nội thất',
    Category_Slug: 'xu-huong-noi-that',
    Tags: 'nội thất văn phòng giám đốc, thiết kế phòng lãnh đạo, bàn giám đốc hiện đại, tủ sách âm tường đèn led',
    Excerpt:
      'Cách thiết kế nội thất văn phòng giám đốc hiện đại với bố cục đối xứng chuẩn mực, bàn Monolith xám đá, hệ tủ âm tường đèn LED ấm và tiêu chuẩn công thái học.',
    Content_HTML: `<p><strong>Nội thất văn phòng giám đốc</strong> không đơn thuần là phòng làm việc cá nhân mà còn là bộ mặt thể hiện tầm vóc, gu thẩm mỹ và sự chuyên nghiệp của cả doanh nghiệp khi đón tiếp đối tác chiến lược. Một phòng lãnh đạo chuẩn mực cần dung hòa ba yếu tố: bố cục uy nghiêm, công thái học thoải mái và bảng màu trầm tĩnh giúp tập trung tối đa.</p>

<p>Từ kinh nghiệm triển khai thực tế dự án <a href="/du-an/van-phong-giam-doc-hien-dai-xam-go" class="blog-link">văn phòng giám đốc đương đại xám – gỗ</a>, đội ngũ kiến trúc sư <strong>PH_47 DESIGN</strong> chia sẻ bộ tiêu chuẩn thiết kế giúp bạn dễ dàng kiến tạo không gian điều hành đẳng cấp.</p>

<h2>4 yếu tố cốt lõi tạo nên nội thất văn phòng giám đốc đẳng cấp</h2>

<p>Xu hướng phòng giám đốc hiện đại đã rời xa những bộ bàn ghế chạm trổ nặng nề để chuyển sang hình khối kiến trúc phẳng, sắc nét và tinh gọn. Vẻ quyền lực đến từ tỷ lệ không gian rộng thoáng, chất liệu cao cấp và cách xử lý ánh sáng gián tiếp tinh tế.</p>

<h3>1. Bố cục đối xứng &amp; điểm tựa phía sau lưng</h3>

<p>Trong cả kiến trúc học lẫn phong thủy ứng dụng, vị trí bàn làm việc giám đốc luôn cần một mảng tường vững chắc phía sau — lý tưởng nhất là <a href="/san-pham/he-tu-sach-am-tuong-den-led-may-do" class="blog-link">hệ tủ sách âm tường đèn LED hắt ấm</a> thiết kế đối xứng kịch trần. Cách bố trí này vừa tạo khung nền sang trọng khi họp trực tuyến, vừa mở tầm nhìn bao quát ra cửa ra vào và khung cửa sổ đón sáng tự nhiên.</p>

<h3>2. Chọn bàn làm việc Monolith &amp; khu vực tiếp khách tách mạch</h3>

<p>Trung tâm của căn phòng là chiếc <a href="/san-pham/ban-giam-doc-monolith-xam-da" class="blog-link">bàn giám đốc khối Monolith xám đá</a> dài từ 2m2 đến 2m6 kèm tủ phụ chữ L giấu kín toàn bộ dây nguồn, ổ cắm và tài liệu mật. Phía trước hoặc lệch một góc nên bố trí bộ sofa da kem ấm cho các buổi trao đổi thân mật với khách VIP.</p>

<h2>Tiêu chuẩn kích thước, ánh sáng và bảng màu khuyến nghị</h2>

<p>Theo hướng dẫn về công thái học nơi làm việc của <a href="https://www.osha.gov" target="_blank" rel="noopener noreferrer">OSHA (Cơ quan An toàn &amp; Sức khỏe Nghề nghiệp)</a>, chiều cao mặt bàn, độ rọi ánh sáng và tư thế ngồi tác động trực tiếp đến hiệu suất ra quyết định và sức khỏe cột sống của người điều hành.</p>

<table>
  <thead>
    <tr>
      <th>Hạng mục</th>
      <th>Thông số tiêu chuẩn khuyến nghị</th>
      <th>Mục đích kỹ thuật</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bàn giám đốc chính</strong></td>
      <td>Dài 2200–2600 × Rộng 900–1000 × Cao 750 mm</td>
      <td>Tạo bề thế lãnh đạo, đủ không gian đặt laptop, tài liệu và tiếp ký</td>
    </tr>
    <tr>
      <td><strong>Hệ tủ hậu trưng bày</strong></td>
      <td>Sâu 380–450 mm, cao kịch trần, LED 3000K giấu rãnh</td>
      <td>Lưu trữ hồ sơ gọn gàng, tạo chiều sâu ánh sáng cho bức tường nền</td>
    </tr>
    <tr>
      <td><strong>Độ rọi ánh sáng (Lux)</strong></td>
      <td>400–500 Lux tại mặt bàn, kết hợp ánh sáng tự nhiên bên hông</td>
      <td>Chống mỏi mắt, không gây lóa màn hình máy tính khi làm việc dài giờ</td>
    </tr>
    <tr>
      <td><strong>Bảng màu chủ đạo</strong></td>
      <td>Xám đá ghi + Vân gỗ ấm + Ghế da kem/nâu đà</td>
      <td>Giữ tâm thế bình tĩnh, sang trọng, đồng bộ dễ kết hợp logo thương hiệu</td>
    </tr>
  </tbody>
</table>

<h2>Cách phối vật liệu để phòng giám đốc vừa sang vừa ấm</h2>

<p>Nếu lạm dụng quá nhiều bề mặt đá hoặc kính lạnh, phòng làm việc rất dễ tạo khoảng cách khi trò chuyện cùng khách hàng. Giải pháp của <strong>PH_47 DESIGN</strong> là phối sàn gỗ tông nâu xám trung tính, ghế da màu kem ấm và những mảng nan lam gỗ đứng phía sau tủ sách — tương tự tinh thần của phong cách <a href="/blog/thiet-ke-noi-that-tong-xam-kem" class="blog-link">thiết kế nội thất tông xám kem</a> đang rất được ưa chuộng.</p>

<blockquote>Kinh nghiệm thi công thực tế: Hãy bố trí sẵn hệ thống đi dây âm sàn ngay từ giai đoạn cải tạo phần thô để vị trí trung tâm đặt bàn giám đốc hoàn toàn sạch dây điện, giữ trọn vẻ tinh gọn cho mặt sàn gỗ.</blockquote>

<h2>Lưu ý quan trọng trước khi đặt đóng nội thất phòng lãnh đạo</h2>

<p>Để quá trình thi công diễn ra nhanh gọn và không làm gián đoạn hoạt động điều hành của doanh nghiệp, bạn nên kiểm tra kỹ 4 bước chuẩn bị sau:</p>

<ul>
  <li><strong>Đo đạc chính xác vị trí cửa sổ và họng gió điều hòa:</strong> Tránh để luồng gió lạnh thổi thẳng vào lưng ghế giám đốc hoặc ánh nắng gắt chiếu thẳng vào màn hình.</li>
  <li><strong>Xử lý tiêu âm tường và trần:</strong> Với phòng giám đốc thường xuyên họp kín, nên bổ sung bông khoáng tiêu âm trong vách thạch cao và dùng cửa gỗ lõi đặc có gioăng cao su kín khít.</li>
  <li><strong>Đồng bộ nhận diện thương hiệu tinh tế:</strong> Gắn logo công ty bằng chữ nổi inox xước hoặc sơn tĩnh điện trên mảng tường bên gọn gàng thay vì treo biển quá lớn.</li>
  <li><strong>Đặt may đo trọn bộ tại một đơn vị duy nhất:</strong> Giúp màu vân gỗ của bàn giám đốc, tủ phụ, tủ hậu và ốp vách đồng nhất 100%, không bị lệch tông giữa các xưởng khác nhau.</li>
</ul>

<h2>Thiết kế &amp; thi công văn phòng giám đốc may đo tại PH_47 DESIGN</h2>

<p>Đội ngũ <strong>PH_47 DESIGN</strong> trực tiếp đo đạc, lên phương án 3D sát hiện trạng và sản xuất lắp đặt trọn gói toàn bộ bàn lãnh đạo, hệ tủ âm tường cũng như hệ thống chiếu sáng. Bạn có thể tham khảo ngay các <a href="/san-pham" class="blog-link">sản phẩm nội thất văn phòng may đo</a> hoặc gửi thông tin mặt bằng tại trang <a href="/lien-he" class="blog-link">đăng ký tư vấn nhanh</a> để nhận phương án bố trí tối ưu nhất.</p>`,
    Featured_Image: '/images/project-manager-office.webp',
    Featured_Alt: 'Nội thất văn phòng giám đốc hiện đại với bàn Monolith xám đá và tủ gỗ âm tường đèn LED PH_47 DESIGN',
    Status: 'published',
    Author: 'KTS. Đ. Phương',
    Author_Role: 'Kiến trúc sư Chủ trì — PH_47 DESIGN',
    Author_Bio:
      'Hơn 8 năm kinh nghiệm thiết kế và chủ trì thi công hơn 120 công trình biệt thự, nhà phố và nội thất may đo cao cấp theo trường phái kiến trúc đương đại tối giản.',
    Author_Avatar: '',
    FAQ_Items: [
      {
        q: 'Diện tích phòng giám đốc bao nhiêu mét vuông là hợp lý?',
        a: 'Phòng giám đốc tiêu chuẩn thường từ 25–35m² cho doanh nghiệp vừa và 40–60m² nếu tích hợp thêm bộ sofa tiếp khách lớn hoặc bàn họp nhanh 6 người ngay trong phòng.',
      },
      {
        q: 'Nên chọn bàn giám đốc gỗ tự nhiên hay gỗ công nghiệp phủ Laminate/Veneer?',
        a: 'Với phong cách hiện đại tối giản, gỗ công nghiệp MDF lõi xanh chống ẩm phủ Laminate vân đá hoặc Veneer gỗ tự nhiên là lựa chọn tối ưu nhờ độ phẳng tuyệt đối, không cong vênh nứt nẻ và dễ tạo dáng khối Monolith sắc nét.',
      },
      {
        q: 'Thời gian thi công trọn gói một phòng giám đốc khoảng bao lâu?',
        a: 'Sau khi chốt bản vẽ 3D và mẫu vật liệu, thời gian sản xuất nội thất tại xưởng và hoàn thiện lắp đặt tại công trình thường chỉ mất từ 12 đến 18 ngày làm việc.',
      },
      {
        q: 'PH_47 DESIGN có nhận thiết kế riêng bàn và tủ giám đốc theo kích thước phòng không?',
        a: 'Có. Toàn bộ bàn giám đốc Monolith và hệ tủ sách âm tường tại PH_47 DESIGN đều được đo đạc và sản xuất may đo theo đúng kích thước thực tế, màu sắc và nhu cầu lưu trữ của từng lãnh đạo.',
      },
    ],
    References:
      'OSHA — Computer Workstations & Office Ergonomics Guidelines | https://www.osha.gov\nDự án Văn phòng Giám đốc Hiện đại Xám – Gỗ | /du-an/van-phong-giam-doc-hien-dai-xam-go\nSản phẩm Bàn Giám Đốc Khối Monolith PH_47 DESIGN | /san-pham/ban-giam-doc-monolith-xam-da',
    Focus_Keyword: 'nội thất văn phòng giám đốc',
    SEO_Title: 'Nội thất văn phòng giám đốc hiện đại sang trọng | PH_47',
    SEO_Description:
      'Bí quyết bố trí nội thất văn phòng giám đốc hiện đại tông xám gỗ: chọn bàn monolith, tủ âm tường đèn LED, ánh sáng và vật liệu khẳng định vị thế lãnh đạo.',
    Canonical_URL: '',
    Robots: 'index, follow',
    TOC_Enabled: true,
    TOC_Max_Level: 3,
    TOC_Default_Open: true,
    TOC_Title: 'Mục lục bài viết',
    Pinned: false,
    SEO_Score: 100,
    Created_at: BASE_TS + 2000,
    Updated_at: BASE_TS + 2000,
    Published_at: BASE_TS + 2000,
  },
]

export function buildSeedDatabasePayload() {
  const toMap = (arr, keyField = 'id') => {
    const out = {}
    for (const item of arr) {
      out[item[keyField]] = item
    }
    return out
  }
  return {
    settings: DEFAULT_SITE_SETTINGS,
    project_categories: toMap(SEED_PROJECT_CATEGORIES, 'id'),
    projects: toMap(SEED_PROJECTS, 'id'),
    product_categories: toMap(SEED_PRODUCT_CATEGORIES, 'id'),
    products: toMap(SEED_PRODUCTS, 'id'),
    blog_categories: toMap(SEED_BLOG_CATEGORIES, 'ID'),
    blog_posts: toMap(SEED_BLOG_POSTS, 'ID'),
  }
}
