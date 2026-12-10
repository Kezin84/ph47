import { DEFAULT_SITE_SETTINGS } from './siteDefaults.js'

const BASE_TS = 1765000000000

export const SEED_PROJECT_CATEGORIES = [
  {
    id: 'PCAT-BIETTHU',
    name: 'Biệt thự & Nhà vườn',
    slug: 'biet-thu',
    description:
      'Thiết kế kiến trúc biệt thự tân cổ điển, biệt thự nhà vườn 1 đến 3 tầng mái ngói và không gian nghỉ dưỡng chuẩn tỷ lệ tại PH47 DESIGN.',
    order: 1,
  },
  {
    id: 'PCAT-NHAPHO',
    name: 'Nhà phố & Không gian sống',
    slug: 'nha-pho',
    description:
      'Giải pháp kiến trúc nhà phố 2 đến 3 tầng bo cong, nhiệt đới, Địa Trung Hải và nhà phố thông tầng tông màu xám, nâu đà và kem sang trọng.',
    order: 2,
  },
  {
    id: 'PCAT-CAFE',
    name: 'Café & Thương mại',
    slug: 'cafe-thuong-mai',
    description:
      'Thiết kế kiến trúc và cảnh quan quán café sân vườn hồ cá Koi, tổ hợp F&B và không gian thương mại ấn tượng bởi PH47 DESIGN.',
    order: 3,
  },
  {
    id: 'PCAT-CANHO',
    name: 'Nội thất Căn hộ & Phòng ngủ',
    slug: 'noi-that-can-ho',
    description:
      'Thiết kế nội thất phòng ngủ Master, căn hộ cao cấp với gỗ tự nhiên, đá vân mây và ánh sáng gián tiếp tinh tế.',
    order: 4,
  },
  {
    id: 'PCAT-VANPHONG',
    name: 'Văn phòng & Không gian Lãnh đạo',
    slug: 'noi-that-van-phong',
    description:
      'Thiết kế phòng giám đốc, văn phòng điều hành phong cách đương đại chuẩn mực, khẳng định vị thế doanh nghiệp.',
    order: 5,
  },
]

export const SEED_PRODUCT_CATEGORIES = [
  {
    id: 'PRCAT-NOITHATGO',
    name: 'Nội thất Phòng khách & Bếp',
    slug: 'noi-that-phong-khach-bep',
    description:
      'Đảo bếp đá nung kết, hệ tủ bếp chữ L, bàn ăn và vách ốp kiến trúc thiết kế thi công theo bản vẽ tại PH47 DESIGN.',
    order: 1,
  },
  {
    id: 'PRCAT-VANPHONG',
    name: 'Nội thất Văn phòng Lãnh đạo',
    slug: 'noi-that-van-phong-lanh-dao',
    description:
      'Bàn giám đốc khối Monolith, hệ tủ sách âm tường đèn LED hắt ấm và đồ gỗ văn phòng thiết kế cao cấp.',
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
    id: 'PRJ-05',
    title: 'Biệt Thự Nhà Vườn 1 Tầng Mái Ngói & Nhà Xe Khung Gỗ Nghệ Thuật',
    slug: 'biet-thu-nha-vuon-1-tang-mai-ngoi-khung-go',
    categoryId: 'PCAT-BIETTHU',
    categoryName: 'Biệt thự & Nhà vườn',
    categorySlug: 'biet-thu',
    style: 'Tropical Contemporary Villa',
    area: '320 m² (Khuôn viên sân vườn 650 m²)',
    location: 'Tuy Hòa, Đắk Lắk & Toàn quốc',
    year: '2026',
    scale: 'Thiết kế Kiến trúc, Cảnh quan & Ánh sáng',
    featured: true,
    status: 'published',
    sortOrder: 1,
    coverImage:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818071/ph47/projects/phoi-canh-15.jpg',
    coverAlt:
      'Phối cảnh ban đêm biệt thự nhà vườn 1 tầng mái ngói và giàn nhà xe khung gỗ nghệ thuật bởi PH47 DESIGN',
    images: [
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818071/ph47/projects/phoi-canh-15.jpg',
        alt: 'Sân gạch tự nhiên và giàn nhà xe khung gỗ lên đèn ấm áp vào buổi tối',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818092/ph47/projects/phoi-canh-16.jpg',
        alt: 'Sảnh chính biệt thự nhà vườn mái dốc nổi bật ánh sáng nội thất ban đêm',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818094/ph47/projects/phoi-canh-18.jpg',
        alt: 'Phối cảnh ban ngày sảnh đón biệt thự kết hợp giàn hoa giấy rực rỡ',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818096/ph47/projects/phoi-canh-19.jpg',
        alt: 'Khoảng sân rộng lát đá và khu nhà xe khung gỗ mộc mạc ban ngày',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818087/ph47/projects/phoi-canh-17.jpg',
        alt: 'Góc cận cảnh giàn mái gỗ gara kết hợp đèn trụ sân vườn ban đêm',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818122/ph47/projects/phoi-canh-28.jpg',
        alt: 'Ánh nắng chiều xuyên qua hệ giàn lam gỗ và khoảng sân tiểu cảnh',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818071/ph47/projects/phoi-canh-13.jpg',
        alt: 'Toàn cảnh tổng thể khu biệt thự sân vườn nhìn từ trên cao vào ban đêm',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818084/ph47/projects/phoi-canh-14.jpg',
        alt: 'Toàn cảnh tổng thể biệt thự nhà vườn 1 tầng và hàng rào thoáng ban ngày',
      },
    ],
    summary:
      'Tổ hợp biệt thự nhà vườn 1 tầng kết hợp mái ngói truyền thống, khối nhà trắng kem hiện đại và giàn nhà xe khung gỗ thủ công đầy cảm xúc ở cả hai sắc thái ngày & đêm.',
    descriptionHtml:
      '<p>Biệt thự nhà vườn 1 tầng do <strong>PH47 DESIGN</strong> thiết kế tập trung vào sự giao hòa trọn vẹn giữa kiến trúc bản địa và tiện nghi nghỉ dưỡng đương đại. Khối nhà chính nâng cốt thoáng mát, mở toàn bộ tầm nhìn ra khoảng sân lát đá và vườn hoa giấy xanh rợp.</p><h2>Điểm nhấn thiết kế nổi bật</h2><ul><li><strong>Giàn nhà xe khung gỗ nghệ thuật:</strong> Kết cấu kèo gỗ bo cong mềm mại nối liền hiên nhà, vừa che nắng mưa vừa làm điểm nhấn thủ công đắt giá.</li><li><strong>Kịch bản ánh sáng Ngày &amp; Đêm:</strong> Hệ đèn rọi cây, đèn trụ lối đi và ánh sáng vàng 3000K hắt từ cửa kính gỗ tạo bầu không khí resort ngay tại gia.</li><li><strong>Quy hoạch cảnh quan đồng bộ:</strong> Tối ưu hướng gió chéo và lối giao thông tách biệt giữa sân tiếp khách và khu để xe gia đình.</li></ul>',
    seoTitle: 'Biệt Thự Nhà Vườn 1 Tầng Mái Ngói & Giàn Gỗ | PH47 DESIGN',
    seoDescription:
      'Phối cảnh ngày & đêm biệt thự nhà vườn 1 tầng mái ngói kết hợp giàn nhà xe khung gỗ nghệ thuật và sân vườn hoa giấy thiết kế bởi PH47 DESIGN.',
    createdAt: BASE_TS + 10000,
    updatedAt: BASE_TS + 10000,
  },
  {
    id: 'PRJ-06',
    title: 'Khu Café Sân Vườn Hồ Cá Koi & Kiến Trúc Đá Chẻ Mái Ngói',
    slug: 'khu-cafe-san-vuon-ho-ca-koi-kien-truc-da',
    categoryId: 'PCAT-CAFE',
    categoryName: 'Café & Thương mại',
    categorySlug: 'cafe-thuong-mai',
    style: 'Indochine & Tropical Garden',
    area: '850 m²',
    location: 'Nam Trung Bộ',
    year: '2026',
    scale: 'Thiết kế Kiến trúc & Cảnh quan F&B trọn gói',
    featured: true,
    status: 'published',
    sortOrder: 2,
    coverImage:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818132/ph47/projects/phoi-canh-29.jpg',
    coverAlt:
      'Toàn cảnh thiết kế quán café sân vườn hồ cá Koi và khối nhà đá chẻ mái ngói bởi PH47 DESIGN',
    images: [
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818132/ph47/projects/phoi-canh-29.jpg',
        alt: 'Góc chim bay toàn cảnh tổ hợp café sân vườn 2 khối nhà đá chẻ và hồ cá Koi',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818135/ph47/projects/phoi-canh-32.jpg',
        alt: 'Cầu gỗ bắc qua hồ cá Koi dẫn vào khu vườn thưởng trà thoáng mát',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818121/ph47/projects/phoi-canh-30.jpg',
        alt: 'Mặt đứng khối nhà 2 tầng ốp đá tự nhiên, cửa vòm sắt và giàn hoa leo',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818135/ph47/projects/phoi-canh-31.jpg',
        alt: 'Cụm bàn tròn dưới tán cây cổ thụ giữa vườn cỏ và lối bước dặm đá',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818135/ph47/projects/phoi-canh-33.jpg',
        alt: 'Tiểu cảnh hòn non bộ thác nước chảy xuống hồ cá Koi tạo vi khí hậu mát mẻ',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818145/ph47/projects/phoi-canh-34.jpg',
        alt: 'Tổng thể bố cục hai khối kiến trúc chữ L ôm trọn không gian sân vườn trung tâm',
      },
    ],
    summary:
      'Tổ hợp café sân vườn sinh thái quy hoạch theo bố cục chữ L ôm trọn hồ cá Koi, cầu gỗ, hòn non bộ thác nước và hai khối kiến trúc đá chẻ mái ngói 2 tầng thoáng mở.',
    descriptionHtml:
      '<p>Với bài toán kinh doanh F&amp;B bền vững, <strong>PH47 DESIGN</strong> kiến tạo khu café sân vườn như một khu vườn nghỉ dưỡng thu nhỏ: tận dụng đá tự nhiên, ngói đất nung, gỗ mộc và mặt nước hồ Koi để hạ nhiệt tự nhiên và tạo hàng chục góc check-in đắt giá.</p><h2>Giải pháp quy hoạch &amp; trải nghiệm khách hàng</h2><ul><li><strong>Phân khu đa dạng trải nghiệm:</strong> Khu phòng máy lạnh tầng 1, ban công lộng gió tầng 2, bàn tròn dưới bóng cây cổ thụ và khu ngồi ven hồ cá Koi.</li><li><strong>Trục cảnh quan mặt nước:</strong> Hòn non bộ kết hợp thác nước tuần hoàn và cầu gỗ tạo âm thanh thư giãn dễ chịu cho thực khách.</li><li><strong>Vật liệu trường tồn:</strong> Tường đá chẻ tự nhiên càng dùng lâu càng đẹp, tiết kiệm tối đa chi phí sơn sửa bảo trì cho chủ đầu tư.</li></ul>',
    seoTitle: 'Thiết Kế Quán Café Sân Vườn Hồ Cá Koi Đẹp | PH47 DESIGN',
    seoDescription:
      'Dự án thiết kế quán café sân vườn 850m² kết hợp hồ cá Koi, cầu gỗ, hòn non bộ và kiến trúc đá chẻ mái ngói 2 tầng bởi đội ngũ PH47 DESIGN.',
    createdAt: BASE_TS + 9000,
    updatedAt: BASE_TS + 9000,
  },
  {
    id: 'PRJ-07',
    title: 'Nhà Vườn 2 Tầng Mái Ngói Đỏ & Gạch Bông Gió (Mẫu 6×22m)',
    slug: 'nha-vuon-2-tang-mai-ngoi-do-6x22m',
    categoryId: 'PCAT-BIETTHU',
    categoryName: 'Biệt thự & Nhà vườn',
    categorySlug: 'biet-thu',
    style: 'Tropical Warm Minimal',
    area: '220 m² sàn (Đất 6×22m)',
    location: 'Toàn quốc',
    year: '2026',
    scale: 'Thiết kế Kiến trúc & Phối cảnh 3D Video',
    featured: true,
    status: 'published',
    sortOrder: 3,
    videoUrl:
      'https://res.cloudinary.com/engdwmki/video/upload/f_auto,q_auto/v1796818149/ph47/videos/nha-vuon-6x22m.mp4',
    coverImage:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818040/ph47/projects/phoi-canh-05.jpg',
    coverAlt:
      'Phối cảnh ban đêm mẫu nhà vườn 2 tầng 6x22m mái ngói đỏ, gạch bông gió và cổng gỗ hiện đại PH47 DESIGN',
    images: [
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818040/ph47/projects/phoi-canh-05.jpg',
        alt: 'Mặt tiền nhà vườn 6x22m lên đèn ấm áp ban đêm cùng tường đá chẻ và gạch bông gió',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818044/ph47/projects/phoi-canh-01.jpg',
        alt: 'Mặt tiền chính diện mẫu nhà 6x22m tông kem ấm với mái ngói đất nung ban ngày',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818040/ph47/projects/phoi-canh-03.jpg',
        alt: 'Góc nghiêng tổng thể khối giật cấp tầng 2 và ban công trồng cây xanh ban ngày',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818055/ph47/projects/phoi-canh-07.jpg',
        alt: 'Phối cảnh góc nghiêng ban đêm nổi bật khoảng hiên rộng thoáng và ánh đèn vàng',
      },
    ],
    summary:
      'Mẫu nhà 6×22m đầy ấm cúng với mái ngói đỏ giật cấp, mảng tường đá rối kết hợp gạch bông gió đất nung, cổng nan gỗ và khoảng ban công xanh thoáng đãng.',
    descriptionHtml:
      '<p>Trên khu đất điển hình <strong>6×22m</strong>, đội ngũ <strong>PH47 DESIGN</strong> chọn giải pháp lùi khối tầng 2 để tạo khoảng hiên mái ngói che nắng mưa và sân vườn ban công rộng rãi, giúp mặt tiền nhà ống trở nên gần gũi như một căn nhà vườn nghỉ dưỡng.</p><h2>Vật liệu mộc mạc &amp; bền bỉ</h2><ul><li><strong>Bộ tứ chất liệu bản địa:</strong> Sơn tường kem cát ấm, mái ngói đất nung, gạch bông gió thông khí và trụ cổng ốp đá rối tự nhiên.</li><li><strong>Cửa gỗ kính lớn &amp; lan can sắt mảnh:</strong> Đưa ánh sáng tự nhiên vào sâu bên trong phòng khách và phòng ngủ tầng 2.</li><li><strong>Chi phí xây dựng tối ưu:</strong> Kết cấu nhịp thẳng gọn gàng, thi công nhanh, dễ bảo trì lâu dài.</li></ul>',
    seoTitle: 'Mẫu Nhà Vườn 2 Tầng 6x22m Mái Ngói Đỏ Đẹp | PH47 DESIGN',
    seoDescription:
      'Chiêm ngưỡng mẫu thiết kế nhà 2 tầng 6x22m mái ngói đỏ, gạch bông gió, tường đá rối kèm video phối cảnh ngày & đêm thực tế từ PH47 DESIGN.',
    createdAt: BASE_TS + 8000,
    updatedAt: BASE_TS + 8000,
  },
  {
    id: 'PRJ-08',
    title: 'Nhà Phố 3 Tầng Bo Cong Đương Đại Tông Kem Đá',
    slug: 'nha-pho-3-tang-bo-cong-duong-dai-kem-da',
    categoryId: 'PCAT-NHAPHO',
    categoryName: 'Nhà phố & Không gian sống',
    categorySlug: 'nha-pho',
    style: 'Organic Modern Townhouse',
    area: '275 m² (3 tầng)',
    location: 'Toàn quốc',
    year: '2026',
    scale: 'Thiết kế Kiến trúc & Mặt tiền',
    featured: true,
    status: 'published',
    sortOrder: 4,
    coverImage:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818065/ph47/projects/phoi-canh-06.jpg',
    coverAlt:
      'Mặt tiền nhà phố 3 tầng bo cong đương đại tông kem đá lên đèn hoàng hôn bởi PH47 DESIGN',
    images: [
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818065/ph47/projects/phoi-canh-06.jpg',
        alt: 'Mặt tiền nhà phố 3 tầng đường cong mềm mại nổi bật đèn LED hắt trần vào lúc hoàng hôn',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818040/ph47/projects/phoi-canh-02.jpg',
        alt: 'Chính diện nhà phố 3 tầng bo cong tông kem sáng cùng bồn cây ban công ban ngày',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818052/ph47/projects/phoi-canh-04.jpg',
        alt: 'Góc phối cảnh 3/4 phô diễn hệ cửa sổ bên hông đón gió tối đa ban ngày',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818063/ph47/projects/phoi-canh-08.jpg',
        alt: 'Phối cảnh 3/4 ban đêm ấm áp ánh đèn nội thất xuyên qua hệ cửa vòm lớn',
      },
    ],
    summary:
      'Ngôn ngữ hình khối bo cong uyển chuyển phá bỏ sự khô cứng của nhà ống truyền thống, kết hợp bảng màu kem đá, bồn hoa ban công và ánh sáng hắt vòm sang trọng.',
    descriptionHtml:
      '<p>Mẫu nhà phố 3 tầng của <strong>PH47 DESIGN</strong> sử dụng các đường cong ban công so le đầy nhịp điệu trên nền sơn kem đá ấm, tạo diện mạo tinh tế và nổi bật giữa khu dân cư cả ban ngày lẫn khi lên đèn buổi tối.</p><ul><li><strong>Hệ vòm bo cong &amp; cửa kính lớn:</strong> Mềm mại hóa hình khối mặt tiền và mở rộng tầm nhìn từ các phòng ngủ.</li><li><strong>Bồn cây xanh tích hợp ban công:</strong> Tạo lớp lọc nắng, giảm bức xạ nhiệt hướng Tây tự nhiên.</li><li><strong>Đèn hắt vòm &amp; đèn âm trần ban công:</strong> Tôn vinh kiến trúc mặt đứng rực rỡ về đêm mà không tốn điện năng.</li></ul>',
    seoTitle: 'Nhà Phố 3 Tầng Bo Cong Hiện Đại Tông Kem | PH47 DESIGN',
    seoDescription:
      'Mẫu thiết kế nhà phố 3 tầng bo cong mềm mại tông màu kem đá hiện đại, bồn hoa ban công và hệ chiếu sáng mặt tiền tinh tế bởi PH47 DESIGN.',
    createdAt: BASE_TS + 7000,
    updatedAt: BASE_TS + 7000,
  },
  {
    id: 'PRJ-09',
    title: 'Nhà Phố 2 Tầng Tropical Đá Chẻ & Sân Vườn Tầng Thượng',
    slug: 'nha-pho-2-tang-tropical-da-che-san-thuong',
    categoryId: 'PCAT-NHAPHO',
    categoryName: 'Nhà phố & Không gian sống',
    categorySlug: 'nha-pho',
    style: 'Tropical Boutique',
    area: '210 m² (2 tầng + mái xanh)',
    location: 'Nam Trung Bộ',
    year: '2026',
    scale: 'Thiết kế Kiến trúc & Nội thất',
    featured: true,
    status: 'published',
    sortOrder: 5,
    coverImage:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818122/ph47/projects/phoi-canh-26.jpg',
    coverAlt:
      'Phối cảnh ban đêm nhà phố 2 tầng phong cách Tropical ốp đá chẻ và ngói đất nung bởi PH47 DESIGN',
    images: [
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818122/ph47/projects/phoi-canh-26.jpg',
        alt: 'Mặt tiền nhà phố 2 tầng Tropical lên đèn vàng rực rỡ qua cổng sắt nghệ thuật ban đêm',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818119/ph47/projects/phoi-canh-24.jpg',
        alt: 'Chính diện ban ngày kết hợp tường trắng kem, đá chẻ tự nhiên và sắc cam đất nung',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818099/ph47/projects/phoi-canh-25.jpg',
        alt: 'Góc nghiêng 3/4 thể hiện mảng vườn mái xanh mát và mái ngói điểm nhấn',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818127/ph47/projects/phoi-canh-27.jpg',
        alt: 'Phối cảnh góc nghiêng ban đêm lung linh ánh đèn hắt tường đá tự nhiên',
      },
    ],
    summary:
      'Ngôi nhà 2 tầng mặt tiền rộng mang hơi thở nhiệt đới phóng khoáng với mảng đá chẻ tự nhiên, sắc nâu đất nung, ô cửa oval tinh tế và vườn cây trên mái.',
    descriptionHtml:
      '<p>Sự kết hợp táo bạo nhưng hài hòa giữa tường sơn trắng kem, đá chẻ mộc, mảng sơn đất nung và giàn cây rủ ban công mang lại cho công trình vẻ đẹp boutique gần gũi với thiên nhiên nhiệt đới.</p><ul><li><strong>Mảng tường đá chẻ có đèn hắt:</strong> Tạo hiệu ứng bóng đổ giàu chiều sâu khi đêm xuống.</li><li><strong>Ô cửa oval &amp; gạch thông gió:</strong> Tạo điểm nhấn thị giác lạ mắt và tăng cường lưu thông gió tự nhiên.</li></ul>',
    seoTitle: 'Nhà Phố 2 Tầng Tropical Đá Chẻ & Vườn Mái | PH47 DESIGN',
    seoDescription:
      'Thiết kế nhà phố 2 tầng phong cách Tropical ốp đá chẻ tự nhiên, sắc đất nung ấm áp và sân vườn mái xanh mát bởi kiến trúc sư PH47 DESIGN.',
    createdAt: BASE_TS + 6000,
    updatedAt: BASE_TS + 6000,
  },
  {
    id: 'PRJ-10',
    title: 'Nhà Phố 3 Tầng Địa Trung Hải Ô Cửa Tròn & Mái Ngói',
    slug: 'nha-pho-3-tang-dia-trung-hai-o-tron-mai-ngoi',
    categoryId: 'PCAT-NHAPHO',
    categoryName: 'Nhà phố & Không gian sống',
    categorySlug: 'nha-pho',
    style: 'Mediterranean Contemporary',
    area: '230 m² (3 tầng)',
    location: 'Toàn quốc',
    year: '2026',
    scale: 'Thiết kế Kiến trúc ngoại thất & Nội thất',
    featured: true,
    status: 'published',
    sortOrder: 6,
    coverImage:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818098/ph47/projects/phoi-canh-21.jpg',
    coverAlt:
      'Phối cảnh ban đêm nhà phố 3 tầng Địa Trung Hải ô cửa tròn và sắc đất nung ấm bởi PH47 DESIGN',
    images: [
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818098/ph47/projects/phoi-canh-21.jpg',
        alt: 'Góc nghiêng ban đêm nổi bật khối ô tròn tầng 3 và ánh đèn vòm ấm áp',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818087/ph47/projects/phoi-canh-20.jpg',
        alt: 'Phối cảnh ban ngày nhà phố 3 tầng Địa Trung Hải hài hòa giữa không gian xanh nhiệt đới',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818098/ph47/projects/phoi-canh-22.jpg',
        alt: 'Mặt đứng chính diện lên đèn buổi tối tinh tế như một khách sạn boutique',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818110/ph47/projects/phoi-canh-23.jpg',
        alt: 'Mặt đứng chính diện ban ngày với cổng vòm mềm mại và mái ngói điểm xuyết',
      },
    ],
    summary:
      'Dấu ấn kiến trúc Địa Trung Hải độc bản cho nhà phố 3 tầng hẹp ngang: phối sắc kem và đất nung terracotta, cổng vòm mềm mại và ô khoét tròn tầng thượng đầy nghệ thuật.',
    descriptionHtml:
      '<p>Lấy cảm hứng từ tinh thần nắng gió vùng Địa Trung Hải, công trình biến mặt tiền nhà phố 3 tầng thành một tác phẩm điêu khắc giàu cảm xúc với khối khoét tròn tầng trên cùng, mái ngói nhỏ điểm xuyết và hệ cửa vòm duyên dáng.</p>',
    seoTitle: 'Nhà Phố 3 Tầng Địa Trung Hải Ô Tròn Độc Bản | PH47 DESIGN',
    seoDescription:
      'Mẫu thiết kế nhà phố 3 tầng phong cách Địa Trung Hải phối sắc kem và đất nung terracotta, cổng vòm tinh tế và ô tròn tầng 3 bởi PH47 DESIGN.',
    createdAt: BASE_TS + 5500,
    updatedAt: BASE_TS + 5500,
  },
  {
    id: 'PRJ-11',
    title: 'Nhà Phố 2 Tầng Tân Cổ Điển Cửa Vòm & Ban Công Sắt Mỹ Thuật',
    slug: 'nha-pho-2-tang-tan-co-dien-cua-vom',
    categoryId: 'PCAT-NHAPHO',
    categoryName: 'Nhà phố & Không gian sống',
    categorySlug: 'nha-pho',
    style: 'Tân Cổ Điển Nhẹ Nhàng',
    area: '200 m² (2 tầng)',
    location: 'Toàn quốc',
    year: '2026',
    scale: 'Thiết kế Kiến trúc & Thi công',
    featured: false,
    status: 'published',
    sortOrder: 7,
    coverImage:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818084/ph47/projects/phoi-canh-11.jpg',
    coverAlt:
      'Mặt tiền nhà phố 2 tầng tân cổ điển ốp đá kem vàng tầng trệt và ban công sắt mỹ thuật PH47 DESIGN',
    images: [
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818084/ph47/projects/phoi-canh-11.jpg',
        alt: 'Chính diện nhà phố 2 tầng tân cổ điển phương án ốp đá marble kem ấm tầng 1',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818071/ph47/projects/phoi-canh-12.jpg',
        alt: 'Góc nghiêng 3/4 nhà phố 2 tầng cửa vòm kính rộng có gara ô tô bên trong',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818068/ph47/projects/phoi-canh-09.jpg',
        alt: 'Phương án mặt tiền tông trắng xám thanh lịch, ban công uốn hoa văn tinh xảo',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818055/ph47/projects/phoi-canh-10.jpg',
        alt: 'Góc nghiêng phương án mặt tiền tông trắng xám tối giản tinh tế',
      },
    ],
    summary:
      'Vẻ đẹp cân đối thanh lịch của nhà phố 2 tầng với cửa vòm kính tầng trệt đón sáng cho phòng khách và gara, kết hợp ốp đá marble kem và lan can sắt nghệ thuật.',
    descriptionHtml:
      '<p>Thiết kế mang lại hai sắc thái vật liệu linh hoạt (đá kem vàng ấm áp hoặc đá trắng xám thanh lịch), giữ trọn đường phào chỉ sắc nét và khoảng ban công tầng 2 rộng rãi cho gia đình thư giãn.</p>',
    seoTitle: 'Nhà Phố 2 Tầng Tân Cổ Điển Cửa Vòm Sang Trọng | PH47',
    seoDescription:
      'Mẫu thiết kế nhà phố 2 tầng tân cổ điển với cửa vòm kính lớn, ốp đá kem mặt tiền tầng 1 và ban công sắt mỹ thuật tinh xảo từ PH47 DESIGN.',
    createdAt: BASE_TS + 5200,
    updatedAt: BASE_TS + 5200,
  },
  {
    id: 'PRJ-12',
    title: 'Nhà Vườn Mái Dốc Ngoại Ô & Nội Thất Gỗ Ấm Tối Giản',
    slug: 'nha-vuon-mai-doc-ngoai-o-noi-that-go-am',
    categoryId: 'PCAT-BIETTHU',
    categoryName: 'Biệt thự & Nhà vườn',
    categorySlug: 'biet-thu',
    style: 'Modern Countryside & Japandi',
    area: '165 m² (1 trệt 1 lửng)',
    location: 'Vùng ngoại ô & Nghỉ dưỡng',
    year: '2026',
    scale: 'Thiết kế Kiến trúc, Cổng vườn & Nội thất',
    featured: false,
    status: 'published',
    sortOrder: 8,
    coverImage:
      'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818148/ph47/projects/phoi-canh-37.jpg',
    coverAlt:
      'Toàn cảnh nhà vườn mái dốc tối giản giữa thiên nhiên ngoại ô và cổng vòm hoa giấy bởi PH47 DESIGN',
    images: [
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818148/ph47/projects/phoi-canh-37.jpg',
        alt: 'Tổng thể ngôi nhà vườn mái dốc màu trắng kem hài hòa cùng vườn hoa và núi non',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818148/ph47/projects/phoi-canh-38.jpg',
        alt: 'Lối vào cổng vòm hoa giấy lãng mạn dẫn thẳng vào hiên nhà vườn',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818148/ph47/projects/phoi-canh-36.jpg',
        alt: 'Không gian nội thất phòng khách và bàn ăn mở rộng cửa sổ gỗ nhìn ra vườn xanh',
      },
      {
        url: 'https://res.cloudinary.com/engdwmki/image/upload/f_auto,q_auto:good,w_1600,c_limit/v1796818135/ph47/projects/phoi-canh-35.jpg',
        alt: 'Khu bếp gỗ sồi sáng ấm áp kết nối gọn gàng cùng cầu thang gỗ lên tầng lửng',
      },
    ],
    summary:
      'Tổ ấm ngoại ô bình yên với cổng vòm hoa giấy, mái dốc tối giản hiện đại cùng không gian nội thất phòng khách, bếp và cầu thang gỗ sồi ấm áp tràn ngập nắng tự nhiên.',
    descriptionHtml:
      '<p>Thiết kế dành cho những gia chủ yêu cuộc sống chậm giữa thiên nhiên: ngoại thất tinh giản nhẹ chi phí, tập trung đầu tư vào vườn hoa cổng vòm và không gian nội thất gỗ tự nhiên liên thông sáng thoáng.</p>',
    seoTitle: 'Nhà Vườn Mái Dốc Ngoại Ô & Nội Thất Gỗ Ấm | PH47 DESIGN',
    seoDescription:
      'Dự án thiết kế nhà vườn mái dốc tối giản kèm cổng vòm hoa giấy và nội thất phòng khách bếp gỗ ấm áp do đội ngũ PH47 DESIGN thực hiện.',
    createdAt: BASE_TS + 5000,
    updatedAt: BASE_TS + 5000,
  },
  {
    id: 'PRJ-01',
    title: 'Không Gian Phòng Khách và Bếp Ăn Thông Tầng Tông Xám Kem',
    slug: 'khong-gian-phong-khach-bep-an-xam-kem',
    categoryId: 'PCAT-NHAPHO',
    categoryName: 'Nhà phố & Không gian sống',
    categorySlug: 'nha-pho',
    style: 'Modern Warm Minimalism',
    area: '240 m² (3 tầng)',
    location: 'Tuy Hòa, Đắk Lắk (Phú Yên cũ)',
    year: '2026',
    scale: 'Thiết kế & Thi công Nội thất trọn gói',
    featured: true,
    status: 'published',
    sortOrder: 9,
    coverImage: '/images/project-modern-kitchen-living.webp',
    coverAlt: 'Nội thất phòng khách bếp ăn hiện đại tông xám đà kem và đá marble do PH47 DESIGN thực hiện',
    images: [
      {
        url: '/images/project-modern-kitchen-living.webp',
        alt: 'Tổng thể phòng bếp đảo đá kem liền bàn ăn và cầu thang kính hiện đại PH47 DESIGN',
      },
      {
        url: '/images/project-master-bedroom.webp',
        alt: 'Không gian phòng ngủ Master phối lam gỗ nâu đà cùng đá vân mây đồng bộ dự án',
      },
    ],
    summary:
      'Giải pháp không gian mở kết nối phòng khách, cầu thang kính khung thép và khu bếp đảo đá vân mây trên nền bảng màu xám đà và kem thanh lịch.',
    descriptionHtml:
      '<p>Công trình nhà phố hiện đại được đội ngũ <strong>PH47 DESIGN</strong> phát triển dựa trên trục ánh sáng tự nhiên xuyên suốt từ mặt tiền tới khu vực bếp ăn. Bảng màu chủ đạo kết hợp nền đá lát kem vân mây, hệ tủ bếp màu xám đà bóng mịn và đảo bếp ốp đá travertine ấm áp.</p><h2>Điểm nhấn kiến trúc &amp; vật liệu</h2><ul><li><strong>Liên thông không gian:</strong> Bỏ vách ngăn cứng, dùng đảo bếp liền bàn ăn 6 ghế làm tâm điểm gắn kết gia đình.</li><li><strong>Cầu thang kính khung tối:</strong> Giải phóng tầm nhìn, tận dụng gầm cầu thang làm hệ tủ rượu âm tường có đèn LED hắt nhẹ.</li><li><strong>Hệ trần giật cấp bo cong:</strong> Kết hợp đèn LED line mảnh và chùm đèn thả pha lê tạo chiều sâu sang trọng về đêm.</li></ul>',
    seoTitle: 'Thiết Kế Nhà Phố Phòng Khách Bếp Xám Kem | PH47 DESIGN',
    seoDescription:
      'Dự án thiết kế nội thất nhà phố 240m² với phòng khách bếp thông tầng tông xám đà kem, đảo bếp đá vân mây và cầu thang kính tối giản bởi PH47 DESIGN.',
    createdAt: BASE_TS,
    updatedAt: BASE_TS,
  },
  {
    id: 'PRJ-02',
    title: 'Biệt Thự Tân Cổ Điển 3 Tầng Mái Kính Sân Thượng',
    slug: 'biet-thu-tan-co-dien-3-tang-mai-kinh',
    categoryId: 'PCAT-BIETTHU',
    categoryName: 'Biệt thự & Nhà vườn',
    categorySlug: 'biet-thu',
    style: 'Tân Cổ Điển Đương Đại',
    area: '380 m² (Sàn 3 tầng)',
    location: 'Nam Trung Bộ',
    year: '2026',
    scale: 'Thiết kế Kiến trúc & Nội thất',
    featured: true,
    status: 'published',
    sortOrder: 10,
    coverImage: '/images/project-neoclassical-villa.webp',
    coverAlt: 'Phối cảnh mặt tiền biệt thự tân cổ điển 3 tầng trắng kem có mái kính sân thượng bởi PH47 DESIGN',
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
      '<p>Biệt thự 3 tầng được kiến trúc sư <strong>PH47 DESIGN</strong> xử lý theo hướng Tân Cổ Điển tiết chế: hệ thức cột vuông khỏe khoắn kết hợp đường gờ phào ngang tạo cảm giác bề thế nhưng vẫn nhẹ nhàng, không lỗi thời theo năm tháng.</p><h2>Giải pháp công năng &amp; vi khí hậu</h2><ul><li><strong>Sảnh đón nâng cốt bậc tam cấp ốp đá tự nhiên:</strong> Tạo độ sang trọng ngay từ lối vào và chống ẩm hiệu quả.</li><li><strong>Hệ mái kính khung thép tầng thượng:</strong> Biến sân thượng thành vườn trà thư giãn chắn nắng mưa linh hoạt.</li><li><strong>Ban công sắt mỹ thuật sơn tĩnh điện:</strong> Tương phản tinh tế cùng nền tường kem sáng và mảng xanh tiểu cảnh.</li></ul>',
    seoTitle: 'Biệt Thự Tân Cổ Điển 3 Tầng Mái Kính Đẹp | PH47 DESIGN',
    seoDescription:
      'Chiêm ngưỡng công trình biệt thự tân cổ điển 3 tầng diện tích 380m² với mặt tiền trắng kem tinh giản, ban công xanh và sân thượng mái kính bởi PH47 DESIGN.',
    createdAt: BASE_TS + 1000,
    updatedAt: BASE_TS + 1000,
  },
  {
    id: 'PRJ-03',
    title: 'Văn Phòng Giám Đốc Phong Cách Đương Đại Xám Gỗ',
    slug: 'van-phong-giam-doc-hien-dai-xam-go',
    categoryId: 'PCAT-VANPHONG',
    categoryName: 'Văn phòng & Không gian Lãnh đạo',
    categorySlug: 'noi-that-van-phong',
    style: 'Executive Minimalism',
    area: '48 m²',
    location: 'Tuy Hòa, Đắk Lắk & Toàn quốc',
    year: '2026',
    scale: 'Thiết kế & Thi công Nội thất trọn gói',
    featured: true,
    status: 'published',
    sortOrder: 11,
    coverImage: '/images/project-manager-office.webp',
    coverAlt: 'Nội thất phòng làm việc giám đốc hiện đại tông xám đá và hệ tủ gỗ đèn LED hắt ấm PH47 DESIGN',
    images: [
      {
        url: '/images/project-manager-office.webp',
        alt: 'Góc nhìn chính diện bàn giám đốc khối Monolith xám đá và hệ tủ sách đối xứng có đèn LED',
      },
    ],
    summary:
      'Không gian điều hành chuẩn mực với bố cục đối xứng uy nghiêm, hệ tủ hậu vân gỗ xám khói tích hợp đèn LED 3000K và bàn làm việc Monolith sắc nét.',
    descriptionHtml:
      '<p>Phòng làm việc lãnh đạo không chỉ là nơi xử lý công việc mà còn đại diện trực tiếp cho tư duy và vị thế doanh nghiệp. <strong>PH47 DESIGN</strong> lựa chọn gam xám ghi trầm đi cùng vân gỗ sồi xám và ghế da kem ấm để giữ trọn sự tập trung lẫn đẳng cấp tiếp đón đối tác.</p><h2>Chi tiết kỹ thuật hoàn thiện</h2><ul><li><strong>Hệ tủ hậu đối xứng kịch trần:</strong> Kết hợp nan lam đứng và dải đèn LED 3000K giấu rãnh tôn vinh vật phẩm trưng bày.</li><li><strong>Bàn lãnh đạo khối Monolith:</strong> Mặt bàn liền khối vát cạnh tinh gọn kèm tủ phụ tích hợp giấu dây điện thông minh.</li><li><strong>Trần phẳng kết hợp khe LED hình học:</strong> Phân bổ độ rọi đồng đều, không gây chói màn hình máy tính.</li></ul>',
    seoTitle: 'Thiết Kế Phòng Giám Đốc Tông Xám Gỗ Đương Đại | PH47',
    seoDescription:
      'Dự án thiết kế thi công văn phòng giám đốc 48m² phong cách hiện đại với bàn Monolith xám đá, hệ tủ âm tường đèn LED hắt ấm và ghế da kem từ PH47 DESIGN.',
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
    location: 'Tuy Hòa, Đắk Lắk (Phú Yên cũ)',
    year: '2026',
    scale: 'Thiết kế & Thi công Nội thất',
    featured: true,
    status: 'published',
    sortOrder: 12,
    coverImage: '/images/project-master-bedroom.webp',
    coverAlt: 'Phòng ngủ Master sang trọng với vách TV lam gỗ nâu đà, đá vân mây và ban công lớn PH47 DESIGN',
    images: [
      {
        url: '/images/project-master-bedroom.webp',
        alt: 'Vách TV phòng ngủ Master phối lam gỗ ấm, tấm đá marble vân mây và nẹp đồng tinh tế',
      },
    ],
    summary:
      'Tổ hợp nghỉ dưỡng riêng tư cân bằng giữa chất liệu lam gỗ nâu đà ấm áp, đá vân mây trung tính, gương trà nẹp đồng và cửa kính rộng mở ra ban công.',
    descriptionHtml:
      '<p>Lấy cảm hứng từ các phòng suite khách sạn 5 sao, phòng ngủ Master do <strong>PH47 DESIGN</strong> thực hiện tập trung vào xúc giác vật liệu và kịch bản chiếu sáng thư giãn trước giờ nghỉ ngơi.</p><h2>Nghệ thuật phối vật liệu 3 lớp</h2><ul><li><strong>Vách TV đa chất liệu:</strong> Lam gỗ nâu đà dọc tạo cảm giác trần cao, kết hợp mảng đá marble xám kem và gương trà viền đồng mảnh.</li><li><strong>Hệ bàn phấn &amp; kệ TV treo liền mạch:</strong> Giữ mặt sàn thông thoáng, tối ưu diện tích di chuyển quanh giường ngủ.</li><li><strong>Rèm hai lớp tông kem:</strong> Điều tiết ánh sáng tự nhiên dịu nhẹ từ ban công lớn vào phòng.</li></ul>',
    seoTitle: 'Phòng Ngủ Master Ốp Lam Gỗ & Đá Vân Mây | PH47 DESIGN',
    seoDescription:
      'Mẫu thiết kế nội thất phòng ngủ Master 36m² đẳng cấp với vách ốp lam gỗ nâu đà, đá marble vân mây, gương trà nẹp đồng và ánh sáng ấm bởi PH47 DESIGN.',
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
    warranty: 'Bảo hành kết cấu 36 tháng, bảo trì trọn đời',
    inStock: true,
    featured: true,
    status: 'published',
    sortOrder: 1,
    coverImage: '/images/project-manager-office.webp',
    coverAlt: 'Bàn giám đốc khối Monolith màu xám đá hiện đại thiết kế thi công bởi PH47 DESIGN',
    images: [
      {
        url: '/images/project-manager-office.webp',
        alt: 'Bàn giám đốc khối Monolith màu xám đá kèm tủ phụ chữ L tinh gọn',
      },
    ],
    summary:
      'Thiết kế khối kiến trúc Monolith tối giản kèm tủ phụ liền hông giấu hoàn toàn dây dẫn, sắc xám đá mờ chống bám vân tay chuẩn phòng lãnh đạo.',
    descriptionHtml:
      '<p><strong>Bàn Giám Đốc Khối Monolith Xám Đá</strong> được đội ngũ kiến trúc sư PH47 DESIGN thiết kế riêng tỷ lệ công thái học và gia công CNC chính xác từng góc vát 45 độ.</p><ul><li>Tích hợp tủ phụ đa ngăn khóa điện tử hoặc khóa cơ âm bên hông.</li><li>Bề mặt chống trầy xước, dễ vệ sinh, không phản quang dưới đèn trần.</li><li>Nhận đo đạc trực tiếp và phối màu đồng bộ với hệ tủ hậu văn phòng.</li></ul>',
    seoTitle: 'Bàn Giám Đốc Khối Monolith Xám Đá | PH47 DESIGN',
    seoDescription:
      'Bàn giám đốc kiến trúc khối Monolith màu xám đá mờ kèm tủ phụ tích hợp giấu dây điện thông minh, gia công sắc nét theo kích thước phòng tại PH47 DESIGN.',
    createdAt: BASE_TS,
    updatedAt: BASE_TS,
  },
  {
    id: 'PRD-02',
    sku: 'PH47-CAB-02',
    name: 'Hệ Tủ Sách Âm Tường Đèn LED Hắt Ấm',
    slug: 'he-tu-sach-am-tuong-den-led-may-do',
    categoryId: 'PRCAT-VANPHONG',
    categoryName: 'Nội thất Văn phòng Lãnh đạo',
    categorySlug: 'noi-that-van-phong-lanh-dao',
    price: 0,
    priceText: 'Từ 4.800.000 ₫ / m²',
    dimensions: 'Đo đạc kịch trần theo thực tế công trình',
    material: 'Gỗ công nghiệp lõi xanh phủ Melamine vân gỗ xám ấm, thanh nhôm định hình LED 3000K cảm biến chạm',
    colorTone: 'Xám Gỗ Ấm / Ánh sáng 3000K',
    warranty: 'Bảo hành 36 tháng, LED và phụ kiện 24 tháng',
    inStock: true,
    featured: true,
    status: 'published',
    sortOrder: 2,
    coverImage: '/images/project-manager-office.webp',
    coverAlt: 'Hệ tủ sách âm tường vân gỗ xám tích hợp nan lam và đèn LED hắt ấm PH47 DESIGN',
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
    seoTitle: 'Hệ Tủ Sách Âm Tường Đèn LED Hắt Ấm | PH47 DESIGN',
    seoDescription:
      'Thi công hệ tủ sách âm tường kịch trần vân gỗ xám tích hợp đèn LED 3000K âm rãnh nhôm, gia công chuẩn từng milimet theo thiết kế tại PH47 DESIGN.',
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
    coverAlt: 'Vách ốp TV lam gỗ nâu đà kết hợp đá vân mây và nẹp đồng tinh tế bởi PH47 DESIGN',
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
    seoTitle: 'Vách Ốp TV Lam Gỗ Nâu Đà & Đá Marble | PH47 DESIGN',
    seoDescription:
      'Thiết kế thi công vách ốp TV lam gỗ nâu đà kết hợp đá marble vân mây, nẹp đồng PVD và đèn LED hắt gián tiếp cao cấp tại PH47 DESIGN.',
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
    dimensions: 'Tổng dài 3200 × R850 × C750/860 mm (Bàn ăn 6 đến 8 ghế)',
    material: 'Đá nung kết Sintered Stone chống ố chống nhiệt ghép vát 45°, khung thùng gỗ chống ẩm, ghế ăn bọc da kem microfiber',
    colorTone: 'Kem Đá Travertine / Xám Nhạt',
    warranty: 'Bảo hành mặt đá & kết cấu 36 tháng',
    inStock: true,
    featured: true,
    status: 'published',
    sortOrder: 4,
    coverImage: '/images/project-modern-kitchen-living.webp',
    coverAlt: 'Đảo bếp đá nung kết tông kem vân mây liền bàn ăn 6 ghế tối giản PH47 DESIGN',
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
    seoTitle: 'Đảo Bếp Đá Nung Kết Kem Liền Bàn Ăn | PH47 DESIGN',
    seoDescription:
      'Đảo bếp đá nung kết màu kem vân mây ghép vát 45° liền khối bàn ăn 6 đến 8 ghế, chống ố chống nhiệt, thiết kế thi công bởi PH47 DESIGN.',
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
    warranty: 'Bảo hành tủ bếp 36 tháng, phụ kiện chính hãng',
    inStock: true,
    featured: false,
    status: 'published',
    sortOrder: 5,
    coverImage: '/images/project-modern-kitchen-living.webp',
    coverAlt: 'Hệ tủ bếp chữ L cánh Acrylic không đường line tông xám đà hiện đại PH47 DESIGN',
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
    seoTitle: 'Hệ Tủ Bếp Chữ L Acrylic Xám Đà Cao Cấp | PH47 DESIGN',
    seoDescription:
      'Thi công hệ tủ bếp chữ L cánh Acrylic không đường line tông xám đà chống nước tuyệt đối, thiết kế chuẩn công năng bếp Việt bởi PH47 DESIGN.',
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
    coverAlt: 'Cầu thang kính cường lực màu khói khung tối tích hợp tủ rượu âm gầm tại PH47 DESIGN',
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
    seoTitle: 'Cầu Thang Kính Khung Thép Kèm Tủ Rượu Gầm | PH47',
    seoDescription:
      'Thiết kế thi công cầu thang kính cường lực màu khói khung thép tối giản kết hợp hệ tủ rượu cánh kính đèn LED âm gầm tinh tế bởi PH47 DESIGN.',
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
      'Kiến thức chuyên sâu về thiết kế kiến trúc biệt thự, nhà phố, quy trình thi công, vật liệu bền vững và dự toán chi phí từ đội ngũ PH47 DESIGN.',
    Order: 1,
    Updated_at: BASE_TS,
  },
  {
    ID: 'CAT-NOITHAT',
    Name: 'Xu hướng Nội thất',
    Slug: 'xu-huong-noi-that',
    Description:
      'Giải pháp phối màu nội thất xám, nâu đà và kem, thiết kế văn phòng lãnh đạo, không gian bếp ăn và nội thất nhà ở thẩm mỹ đương đại.',
    Order: 2,
    Updated_at: BASE_TS,
  },
]

export const SEED_BLOG_POSTS = [
  {
    ID: 'POST-SEO04',
    Sort_order: 1,
    Title: 'Tư vấn thiết kế kiến trúc nhà ở Phú Yên, Đắk Lắk và toàn quốc chuẩn mực',
    Slug: 'tu-van-thiet-ke-kien-truc-nha-o',
    Category_ID: 'CAT-CAMNANG',
    Category_Name: 'Cẩm nang Kiến trúc',
    Category_Slug: 'cam-nang-kien-truc',
    Tags: 'tư vấn thiết kế kiến trúc nhà ở, thiết kế nội thất nhà ở, thiết kế nhà Phú Yên, thiết kế nhà Tuy Hòa, thiết kế nhà Đắk Lắk',
    Excerpt:
      'Hướng dẫn trọn bộ từ tư vấn thiết kế kiến trúc nhà ở, bố trí công năng, thiết kế nội thất đến kiểm soát dự toán thi công tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
    Content_HTML: `<p><strong>Tư vấn thiết kế kiến trúc nhà ở</strong> là bước định hình toàn bộ công năng, kết cấu an toàn, thông gió tự nhiên và dự toán chi phí trước khi khởi công. Tại PH47 DESIGN (Tuy Hòa, Phú Yên cũ, nay thuộc Đắk Lắk), quy trình thiết kế trọn gói áp dụng đơn giá từ 100.000 đến 200.000 đồng/m² cho nhà phố, nhà vườn và biệt thự trên toàn quốc.</p>

<p>Một bộ hồ sơ bản vẽ đầy đủ giúp gia chủ tránh tình trạng đục phá sửa chữa giữa chừng và kiểm soát vật tư sát thực tế ngay từ đầu. Bạn có thể tham khảo trước các mẫu <a href="/du-an" class="blog-link">dự án thiết kế kiến trúc nhà ở</a> thực tế để hình dung rõ tỷ lệ không gian phù hợp với khu đất của mình.</p>

<h2>Vì sao nên thuê tư vấn thiết kế kiến trúc nhà ở trước khi xây dựng?</h2>

<p>Thuê đơn vị thiết kế chuyên nghiệp giúp tiết kiệm khoảng 10 đến 15 phần trăm chi phí phát sinh nhờ tính toán chuẩn tải trọng móng, bố trí đường ống kỹ thuật gọn gàng và tối ưu ánh sáng tự nhiên. Công trình vừa thoáng mát vừa giữ được giá trị thẩm mỹ lâu dài nhiều thập kỷ.</p>

<p>Theo Quy chuẩn kỹ thuật quốc gia về nhà ở ban hành bởi <a href="https://moc.gov.vn" target="_blank" rel="noopener noreferrer">Bộ Xây dựng Việt Nam</a>, khoảng lùi, mật độ xây dựng và thông gió chiếu sáng tự nhiên đều phải được tính toán đồng bộ ngay từ khâu xin phép xây dựng để bảo đảm an toàn pháp lý.</p>

<blockquote>Kinh nghiệm thực tế từ KTS. Đ. Phương: Nhiều gia chủ tự xây theo thợ quen thường tốn thêm hàng trăm triệu đồng vì thiếu bản vẽ điện nước và kết cấu đồng bộ. Chi phí thiết kế chỉ chiếm khoảng 2 đến 3 phần trăm tổng mức đầu tư nhưng bảo vệ toàn bộ 97 phần trăm chi phí thi công còn lại.</blockquote>

<h2>Đặc thù thiết kế nhà ở tại Tuy Hòa, Phú Yên, Đắk Lắk và các tỉnh thành</h2>

<p>Khí hậu khu vực Tuy Hòa, Phú Yên ven biển có gió Lào nóng, nắng hướng Tây gắt và mưa bão theo mùa, trong khi khu vực Đắk Lắk lại chênh lệch nhiệt độ ngày đêm lớn kèm gió cao nguyên mạnh. Vì vậy, giải pháp kiến trúc phải xử lý vi khí hậu riêng cho từng vùng đất chứ không áp dụng một mẫu rập khuôn.</p>

<table>
  <thead>
    <tr>
      <th>Khu vực áp dụng</th>
      <th>Đặc trưng nắng gió</th>
      <th>Giải pháp kiến trúc nhà ở ưu tiên</th>
      <th>Vật liệu gợi ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tuy Hòa và ven biển Phú Yên</strong></td>
      <td>Nắng gắt, gió biển mang hơi muối, bão mùa cuối năm</td>
      <td>Tạo hiên sâu, lam chắn nắng hướng Tây, giếng trời đối lưu, mái ngói liên kết chắc</td>
      <td>Sơn ngoại thất kháng kiềm muối, cửa nhôm kính dày, đá chẻ tự nhiên</td>
    </tr>
    <tr>
      <td><strong>Khu vực Đắk Lắk và Tây Nguyên</strong></td>
      <td>Nắng ban ngày, se lạnh về đêm, gió lớn mùa khô</td>
      <td>Giữ khối nhà ấm, mở cửa kính đón nắng sáng hướng Đông Nam, sân hiên có mái che</td>
      <td>Gỗ sồi hoặc gỗ chịu ẩm, tường hai lớp cách nhiệt, đá bazan bản địa</td>
    </tr>
    <tr>
      <td><strong>Đô thị và tỉnh thành toàn quốc</strong></td>
      <td>Nhà ống hẹp ngang, ít mặt thoáng bên hông</td>
      <td>Bố trí giếng trời giữa nhà, lệch tầng lấy sáng, liên thông phòng khách và bếp ăn</td>
      <td>Nội thất tông xám kem sáng thoáng, gạch khổ lớn ít mạch, kính an toàn</td>
    </tr>
  </tbody>
</table>

<h2>Quy trình thiết kế kiến trúc và nội thất nhà ở 4 bước</h2>

<p>Tại PH47 DESIGN, toàn bộ quá trình từ lúc tiếp nhận khu đất đến khi bàn giao hồ sơ thi công được chia thành 4 giai đoạn rõ ràng. Khách hàng tại Tuy Hòa, Phú Yên, Đắk Lắk được khảo sát trực tiếp, còn khách hàng ở xa toàn quốc làm việc qua bản vẽ định vị, video hiện trạng và họp duyệt phương án trực tuyến.</p>

<ol>
  <li><strong>Khảo sát khu đất và nhu cầu gia đình:</strong> Đo đạc kích thước thực tế, kiểm tra hướng nắng gió, kết hợp công cụ <a href="/phong-thuy" class="blog-link">xem hướng nhà hợp tuổi</a> để chốt số phòng ngủ, vị trí bếp và lối giao thông.</li>
  <li><strong>Lên mặt bằng công năng và phối cảnh 3D:</strong> Chốt tỷ lệ hình khối mặt tiền, sân vườn và phối cảnh nội thất từng phòng kèm bảng mẫu vật liệu thực tế.</li>
  <li><strong>Triển khai hồ sơ kỹ thuật thi công:</strong> Hoàn thiện đầy đủ bản vẽ kiến trúc, kết cấu thép móng mái, cấp thoát nước, điện chiếu sáng MEP và chi tiết đồ gỗ nội thất.</li>
  <li><strong>Bóc tách dự toán và giám sát tác giả:</strong> Hỗ trợ kiểm tra các mốc thi công quan trọng và đồng bộ sản xuất lắp đặt từ danh mục <a href="/san-pham" class="blog-link">sản phẩm nội thất nhà ở</a>.</li>
</ol>

<h3>Kết hợp đồng bộ kiến trúc và nội thất ngay từ đầu</h3>

<p>Khi kiến trúc và nội thất được thiết kế chung một đơn vị, vị trí cột, dầm trần, ổ cắm và họng máy lạnh sẽ khớp chính xác với giường tủ và đảo bếp. Gia chủ không phải đục tường đi lại dây điện khi vào giai đoạn hoàn thiện nội thất.</p>

<p>Nếu yêu thích phong cách nhẹ nhàng bền đẹp, bạn có thể tham khảo thêm bài hướng dẫn <a href="/blog/thiet-ke-noi-that-tong-xam-kem" class="blog-link">thiết kế nội thất tông xám kem</a> hoặc đặt lịch trao đổi riêng tại trang <a href="/lien-he" class="blog-link">liên hệ tư vấn thiết kế nhà ở</a> để nhận khái toán chi phí sát diện tích thực tế.</p>

<h2>Checklist chuẩn bị trước khi làm việc với kiến trúc sư</h2>

<p>Để buổi trao đổi phương án nhà ở đạt hiệu quả cao ngay từ lần đầu, gia chủ nên chuẩn bị sẵn 4 thông tin cơ bản dưới đây:</p>

<ul>
  <li><strong>Sổ đỏ hoặc trích lục kích thước đất:</strong> Giúp xác định đúng ranh giới lộ giới, khoảng lùi và hình dáng thửa đất vuông hay xéo.</li>
  <li><strong>Số lượng thành viên và nhu cầu phòng:</strong> Xác định rõ số phòng ngủ hiện tại, dự phòng tương lai, phòng thờ, gara ô tô và sân vườn.</li>
  <li><strong>Ngân sách xây dựng dự kiến:</strong> Giúp kiến trúc sư cân đối diện tích sàn, kết cấu mái và gói vật liệu hoàn thiện vừa túi tiền.</li>
  <li><strong>Hình mẫu phong cách yêu thích:</strong> Chọn 2 đến 3 mẫu nhà vườn, nhà phố hiện đại hoặc tân cổ điển bạn ưng ý để rút ngắn thời gian thống nhất ý tưởng.</li>
</ul>`,
    Featured_Image: '/images/project-neoclassical-villa.webp',
    Featured_Alt: 'Dịch vụ tư vấn thiết kế kiến trúc nhà ở và nội thất tại Phú Yên, Đắk Lắk và toàn quốc bởi PH47 DESIGN',
    Status: 'published',
    Author: 'KTS. Đ. Phương',
    Author_Role: 'Kiến trúc sư Chủ trì tại PH47 DESIGN',
    Author_Bio:
      'Hơn 8 năm kinh nghiệm tư vấn thiết kế và chủ trì thi công hơn 120 công trình nhà ở, biệt thự, nhà phố và nội thất tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
    Author_Avatar: '',
    FAQ_Items: [
      {
        q: 'PH47 DESIGN nhận tư vấn thiết kế kiến trúc nhà ở tại những khu vực nào?',
        a: 'Văn phòng PH47 DESIGN đặt tại 163 Nguyễn Huệ, Tuy Hòa, tỉnh Đắk Lắk (khu vực Phú Yên cũ), trực tiếp khảo sát tại Tuy Hòa, Phú Yên, Đắk Lắk và các tỉnh lân cận, đồng thời nhận tư vấn thiết kế online đầy đủ hồ sơ kỹ thuật cho khách hàng trên toàn quốc.',
      },
      {
        q: 'Đơn giá tư vấn thiết kế kiến trúc nhà ở và nội thất hiện nay là bao nhiêu?',
        a: 'Đơn giá thiết kế tại PH47 DESIGN dao động minh bạch từ 100.000 đến 200.000 đồng/m² sàn tùy theo gói kiến trúc cơ bản, nhà vườn, tân cổ điển hay trọn gói cả nội thất 3D. Khách hàng ký thi công trọn gói sẽ được giảm trừ trực tiếp phí thiết kế.',
      },
      {
        q: 'Thời gian hoàn thành một bộ hồ sơ thiết kế nhà ở mất bao lâu?',
        a: 'Với nhà phố hoặc nhà vườn quy mô phổ biến, thời gian từ khảo sát, duyệt mặt bằng, phối cảnh 3D đến bàn giao đầy đủ hồ sơ kỹ thuật thi công mất khoảng 25 đến 40 ngày làm việc tùy mức độ chi tiết nội thất.',
      },
      {
        q: 'Ở tỉnh xa ngoài Phú Yên và Đắk Lắk có thể thuê thiết kế được không?',
        a: 'Hoàn toàn được. Đội ngũ kiến trúc sư hướng dẫn đo đạc hiện trạng hoặc nhận bản vẽ địa chính, họp trình bày phương án 3D trực tuyến rõ ràng từng giai đoạn và gửi trọn bộ hồ sơ kỹ thuật bản mềm lẫn bản in đóng quyển toàn quốc.',
      },
    ],
    References:
      'Bộ Xây dựng Việt Nam: Quy chuẩn kỹ thuật Quốc gia về Nhà ở | https://moc.gov.vn\nHội Kiến trúc sư Việt Nam: Tạp chí Kiến trúc | https://www.tapchikientruc.com.vn\nDanh mục Dự án Nhà ở PH47 DESIGN | /du-an',
    Focus_Keyword: 'tư vấn thiết kế kiến trúc nhà ở',
    SEO_Title: 'Tư vấn thiết kế kiến trúc nhà ở Phú Yên, Đắk Lắk | PH47',
    SEO_Description:
      'Dịch vụ tư vấn thiết kế kiến trúc nhà ở và nội thất tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc. Tối ưu công năng, khí hậu, hồ sơ chuẩn và báo giá rõ.',
    Canonical_URL: '',
    Robots: 'index, follow',
    TOC_Enabled: true,
    TOC_Max_Level: 3,
    TOC_Default_Open: true,
    TOC_Title: 'Mục lục bài viết',
    Pinned: true,
    SEO_Score: 100,
    Created_at: BASE_TS + 3000,
    Updated_at: BASE_TS + 3000,
    Published_at: BASE_TS + 3000,
  },
  {
    ID: 'POST-SEO05',
    Sort_order: 2,
    Title: 'Tư vấn thiết kế nhà ở Tuy Hòa Phú Yên: Giải pháp nắng gió và chi phí',
    Slug: 'tu-van-thiet-ke-nha-o-tuy-hoa-phu-yen',
    Category_ID: 'CAT-CAMNANG',
    Category_Name: 'Cẩm nang Kiến trúc',
    Category_Slug: 'cam-nang-kien-truc',
    Tags: 'tư vấn thiết kế nhà ở Tuy Hòa Phú Yên, thiết kế nhà Tuy Hòa, kiến trúc sư Phú Yên, thiết kế nhà ở Đắk Lắk',
    Excerpt:
      'Kinh nghiệm tư vấn thiết kế nhà ở Tuy Hòa Phú Yên và khu vực Đắk Lắk: chọn hướng đón gió biển, chống nóng hướng Tây, xử lý chống bão mái ngói và dự toán chi phí.',
    Content_HTML: `<p><strong>Tư vấn thiết kế nhà ở Tuy Hòa Phú Yên</strong> cần giải quyết trực diện bài toán khí hậu duyên hải Nam Trung Bộ gồm nắng hướng Tây gay gắt, gió biển mang hơi muối và mùa mưa bão cuối năm. Thiết kế đúng kỹ thuật ngay từ bản vẽ giúp ngôi nhà mát tự nhiên ban ngày, bền vững kết cấu và tiết kiệm điện năng lâu dài.</p>

<p>Với văn phòng tại 163 Nguyễn Huệ, Tuy Hòa (tỉnh Đắk Lắk, khu vực Phú Yên cũ), đội ngũ PH47 DESIGN trực tiếp đo đạc thực tế từng lô đất từ nhà phố trung tâm đến nhà vườn ngoại ô. Bạn có thể xem thêm bài tổng quan về <a href="/blog/tu-van-thiet-ke-kien-truc-nha-o" class="blog-link">tư vấn thiết kế kiến trúc nhà ở</a> trên toàn quốc để nắm rõ bộ hồ sơ tiêu chuẩn.</p>

<h2>Đặc điểm địa chất và khí hậu khi thiết kế nhà tại Tuy Hòa, Phú Yên</h2>

<p>Khu vực trung tâm Tuy Hòa có nền đất cát pha ven sông Ba và ven biển, đòi hỏi phương án móng băng hoặc móng cọc gia cố hợp lý để tránh lún nứt cục bộ. Đồng thời, gió mùa Đông Nam thổi mạnh vào mùa hè là nguồn làm mát quý giá cần được dẫn xuyên suốt từ mặt tiền ra sân sau.</p>

<p>Theo tài liệu kỹ thuật xây dựng nhà ở vùng thường xuyên chịu ảnh hưởng gió bão của <a href="https://moc.gov.vn" target="_blank" rel="noopener noreferrer">Bộ Xây dựng Việt Nam</a>, hệ mái dốc, cửa đi mặt tiền và mảng tường bao cần tính toán neo giữ liên kết chặt với hệ dầm giằng bê tông cốt thép.</p>

<blockquote>Lưu ý từ kiến trúc sư PH47 DESIGN tại Tuy Hòa: Với nhà hướng Tây hoặc Tây Nam, không nên làm toàn bộ mặt tiền bằng kính phẳng sát đường. Hãy lùi khối cửa kính vào trong từ 1,2 đến 1,5 mét hoặc bố trí hệ lam gỗ, gạch bông gió để tạo bóng râm tự nhiên.</blockquote>

<h2>4 giải pháp kiến trúc và nội thất phù hợp nhà ở Phú Yên và Đắk Lắk</h2>

<p>Dù xây nhà phố 2 đến 3 tầng trong nội thành Tuy Hòa hay nhà vườn 1 tầng rộng rãi ở vùng ven và khu vực Đắk Lắk, công trình đạt chuẩn đều cần đáp ứng đồng bộ 4 giải pháp dưới đây.</p>

<ul>
  <li><strong>Tạo hành lang đệm và giếng trời đối lưu:</strong> Đặt cầu thang kết hợp giếng trời ở giữa nhà giúp hút khí nóng thoát lên mái, kéo gió mát từ cửa chính vào sâu các phòng ngủ phía sau.</li>
  <li><strong>Chọn vật liệu chống ẩm muối và bền màu:</strong> Ưu tiên cửa nhôm hệ gioăng kín, gạch ốp lát độ hút nước thấp, nội thất gỗ MDF lõi xanh chống ẩm hoặc gỗ tự nhiên tẩm sấy kỹ.</li>
  <li><strong>Xử lý sân trước và mái che thực tế:</strong> Thiết kế <a href="/du-an/biet-thu-nha-vuon-1-tang-mai-ngoi-khung-go" class="blog-link">nhà vườn mái ngói có hiên che rộng</a> giúp chắn mưa tạt trực tiếp vào cửa gỗ và tạo khoảng sinh hoạt ngoài trời thoáng mát vào buổi chiều.</li>
  <li><strong>Tối ưu nội thất liền khối gọn gàng:</strong> Sử dụng <a href="/du-an/khong-gian-phong-khach-bep-an-xam-kem" class="blog-link">không gian phòng khách và bếp ăn thông tầng</a> với bảng màu kem đá và xám ấm để giữ cảm giác rộng rãi và dễ vệ sinh quanh năm.</li>
</ul>

<h2>Bảng khái toán chi phí thiết kế kiến trúc tại Phú Yên và Đắk Lắk</h2>

<p>Mức phí thiết kế phụ thuộc vào loại hình công trình và việc gia chủ có triển khai thêm bản vẽ nội thất 3D chi tiết hay không. Bảng dưới đây giúp bạn chủ động dự trù ngân sách trước khi khởi công.</p>

<table>
  <thead>
    <tr>
      <th>Gói dịch vụ thiết kế</th>
      <th>Đơn giá tham khảo</th>
      <th>Hạng mục hồ sơ bàn giao</th>
      <th>Phù hợp công trình</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Kiến trúc Cơ bản</strong></td>
      <td>100.000 đến 120.000 đ/m²</td>
      <td>Mặt bằng, 3D ngoại thất, kết cấu, điện nước MEP, xin phép xây dựng</td>
      <td>Nhà vườn 1 tầng, nhà phố đơn giản tối ưu ngân sách</td>
    </tr>
    <tr>
      <td><strong>Kiến trúc và Nội thất 3D</strong></td>
      <td>140.000 đến 170.000 đ/m²</td>
      <td>Đủ hồ sơ kiến trúc kèm phối cảnh 3D và triển khai chi tiết đồ gỗ nội thất</td>
      <td>Nhà phố 2 đến 3 tầng, căn hộ, gia đình cần đồng bộ từ ngoài vào trong</td>
    </tr>
    <tr>
      <td><strong>Biệt thự và Tân cổ điển</strong></td>
      <td>160.000 đến 200.000 đ/m²</td>
      <td>Hồ sơ kiến trúc chuyên sâu, chi tiết phào chỉ, sân vườn và nội thất nhà ở</td>
      <td>Biệt thự vườn, biệt thự 3 tầng, công trình diện tích lớn</td>
    </tr>
  </tbody>
</table>

<h2>Tư vấn thiết kế nhà ở Tuy Hòa Phú Yên trực tiếp cùng PH47 DESIGN</h2>

<p>Quy trình làm việc tại địa phương giúp kiến trúc sư trực tiếp kiểm tra tim cọc, độ cao cốt nền, hướng nắng thực tế và đồng hành giám sát tác giả trong suốt quá trình thợ thi công. Gia chủ cũng có thể đối chiếu trước yếu tố tuổi xây nhà qua công cụ <a href="/phong-thuy" class="blog-link">xem hướng nhà chuẩn Bát Trạch</a> ngay trên website.</p>

<p>Nếu bạn đang chuẩn bị xây nhà phố, nhà vườn hay cải tạo không gian sống tại Tuy Hòa, Phú Yên, Đắk Lắk hoặc các tỉnh thành khác, hãy ghé xem <a href="/du-an" class="blog-link">bộ sưu tập công trình thực tế</a> hoặc gửi yêu cầu tại trang <a href="/lien-he" class="blog-link">liên hệ tư vấn thiết kế miễn phí</a> để nhận mặt bằng gợi ý và khái toán sát thực tế.</p>`,
    Featured_Image: '/images/project-modern-kitchen-living.webp',
    Featured_Alt: 'Tư vấn thiết kế nhà ở Tuy Hòa Phú Yên và nội thất phòng khách bếp hiện đại PH47 DESIGN',
    Status: 'published',
    Author: 'KTS. Đ. Phương',
    Author_Role: 'Kiến trúc sư Chủ trì tại PH47 DESIGN',
    Author_Bio:
      'Hơn 8 năm kinh nghiệm tư vấn thiết kế và chủ trì thi công hơn 120 công trình nhà ở, biệt thự, nhà phố và nội thất tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
    Author_Avatar: '',
    FAQ_Items: [
      {
        q: 'Văn phòng tư vấn thiết kế nhà ở Tuy Hòa Phú Yên của PH47 DESIGN ở đâu?',
        a: 'Văn phòng PH47 DESIGN tọa lạc tại 163 Nguyễn Huệ, Tuy Hòa, tỉnh Đắk Lắk (khu vực TP. Tuy Hòa, tỉnh Phú Yên cũ). Bạn có thể liên hệ hotline 0702 777 857 để hẹn kiến trúc sư khảo sát đất trực tiếp miễn phí.',
      },
      {
        q: 'Xây nhà ở Tuy Hòa nên chọn mái ngói hay mái bằng bê tông?',
        a: 'Cả hai phương án đều tốt nếu xử lý kỹ thuật đúng. Mái ngói có hệ kèo thép hoặc đổ bê tông dán ngói chống nóng và thoát nước mưa nhanh trong mùa bão, còn mái bằng hiện đại cần chống thấm 2 lớp và lớp gạch hoặc xốp cách nhiệt phía trên.',
      },
      {
        q: 'PH47 DESIGN có hỗ trợ hồ sơ xin phép xây dựng tại Tuy Hòa và Đắk Lắk không?',
        a: 'Có. Trong tất cả các gói tư vấn thiết kế kiến trúc nhà ở, PH47 DESIGN đều chuẩn bị sẵn bản vẽ xin phép xây dựng đúng quy chuẩn mật độ, chiều cao và khoảng lùi để gia chủ nộp hồ sơ thuận lợi.',
      },
      {
        q: 'Chi phí thiết kế có được giảm nếu ký thi công trọn gói không?',
        a: 'Có. Khi khách hàng ký hợp đồng thi công phần hoàn thiện hoặc thi công nội thất trọn gói cùng PH47 DESIGN, chi phí thiết kế ban đầu sẽ được chiết khấu giảm trực tiếp theo quy mô hợp đồng.',
      },
    ],
    References:
      'Bộ Xây dựng Việt Nam: Hướng dẫn nhà ở an toàn chống bão | https://moc.gov.vn\nHội Kiến trúc sư Việt Nam: Tạp chí Kiến trúc | https://www.tapchikientruc.com.vn\nCông trình Nhà phố Xám Kem tại Tuy Hòa | /du-an/khong-gian-phong-khach-bep-an-xam-kem',
    Focus_Keyword: 'tư vấn thiết kế nhà ở Tuy Hòa Phú Yên',
    SEO_Title: 'Tư vấn thiết kế nhà ở Tuy Hòa Phú Yên Đắk Lắk | PH47',
    SEO_Description:
      'Kinh nghiệm tư vấn thiết kế nhà ở Tuy Hòa Phú Yên và khu vực Đắk Lắk: giải pháp chống nắng gió, thông gió chéo, hồ sơ kỹ thuật và chi phí xây nhà.',
    Canonical_URL: '',
    Robots: 'index, follow',
    TOC_Enabled: true,
    TOC_Max_Level: 3,
    TOC_Default_Open: true,
    TOC_Title: 'Mục lục bài viết',
    Pinned: true,
    SEO_Score: 100,
    Created_at: BASE_TS + 2500,
    Updated_at: BASE_TS + 2500,
    Published_at: BASE_TS + 2500,
  },
  {
    ID: 'POST-SEO01',
    Sort_order: 3,
    Title: 'Thiết kế nội thất tông xám kem: Công thức phối màu chuẩn sang',
    Slug: 'thiet-ke-noi-that-tong-xam-kem',
    Category_ID: 'CAT-CAMNANG',
    Category_Name: 'Cẩm nang Kiến trúc',
    Category_Slug: 'cam-nang-kien-truc',
    Tags: 'thiết kế nội thất tông xám kem, bảng màu xám đà kem, nội thất tối giản ấm áp, vật liệu kiến trúc',
    Excerpt:
      'Bí quyết phối tỷ lệ 60-30-10 giữa nền kem đá, xám trung tính và điểm nhấn nâu đà ấm áp giúp không gian sống sang trọng, bền thẩm mỹ suốt nhiều thập kỷ.',
    Content_HTML: `<p><strong>Thiết kế nội thất tông xám kem</strong> là nghệ thuật cân bằng giữa sắc xám đá tĩnh tại, nền kem ấm áp và các mảng nâu đà tự nhiên của gỗ. Công thức tỷ lệ chuẩn 60% kem sáng, 30% xám trung tính và 10% vật liệu điểm nhấn giúp ngôi nhà rộng thoáng, sang trọng mà không bao giờ gây cảm giác lạnh lẽo.</p>

<p>Khác với những bảng màu chạy theo trào lưu ngắn hạn, sắc độ xám, nâu đà và kem lấy cảm hứng trực tiếp từ đá travertine, bê tông mài và gỗ sồi tự nhiên. Đây cũng là ngôn ngữ thẩm mỹ chủ đạo trong nhiều <a href="/du-an" class="blog-link">dự án thiết kế kiến trúc tại PH47 DESIGN</a> nhờ khả năng giữ trọn vẻ thanh lịch sau hàng chục năm sử dụng.</p>

<h2>Vì sao thiết kế nội thất tông xám kem trở thành chuẩn mực kiến trúc đương đại?</h2>

<p>Một không gian sống đáng giá cần mang lại sự thư thái cho thị giác ngay khi gia chủ bước qua ngưỡng cửa. Nền kem đá giúp khuếch tán ánh sáng tự nhiên mềm mại hơn hẳn sơn trắng thuần, tránh hiện tượng chói gắt vào buổi trưa nắng ở khí hậu nhiệt đới Việt Nam.</p>

<p>Trong khi đó, sắc xám ghi và xám đà đóng vai trò làm nền trung tính nâng đỡ các đường nét nội thất, tranh treo tường và ánh sáng đèn LED 3000K. Theo các nghiên cứu về tâm lý màu sắc không gian sống được công bố trên <a href="https://www.archdaily.com" target="_blank" rel="noopener noreferrer">ArchDaily</a>, các gam trung tính ấm giúp giảm căng thẳng thị giác và cải thiện chất lượng nghỉ ngơi rõ rệt.</p>

<blockquote>Mẹo kiến trúc sư PH47 DESIGN: Đừng chọn màu xám pha ánh xanh lạnh cho phòng khách ít nắng. Hãy ưu tiên xám ấm (Warm Greige) pha chút sắc nâu đà để không gian luôn có chiều sâu và sức sống vào cả ban ngày lẫn buổi tối.</blockquote>

<h2>Công thức tỷ lệ vàng 60 30 10 và bảng phối vật liệu thực tế</h2>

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

<h2>Ứng dụng bảng màu xám đà kem cho từng không gian chức năng</h2>

<h3>1. Phòng khách và bếp ăn liên thông</h3>

<p>Ở khu vực sinh hoạt chung, nên đặt nền gạch khổ lớn màu kem vân mây làm sàn xuyên suốt để nối liền phòng khách với bếp ăn. Bạn có thể tham khảo mẫu <a href="/du-an/khong-gian-phong-khach-bep-an-xam-kem" class="blog-link">nhà phố phòng khách bếp xám kem</a> kết hợp <a href="/san-pham/dao-bep-da-nung-ket-kem-van-may" class="blog-link">đảo bếp đá nung kết liền bàn ăn</a> và hệ tủ bếp chữ L màu xám đà sạch sẽ.</p>

<h3>2. Phòng ngủ Master thư giãn</h3>

<p>Với phòng ngủ, tăng tỷ lệ gỗ nâu đà lên khoảng 20% thông qua mảng lam gỗ ốp vách TV hoặc vách đầu giường bọc nỉ kem xám. Kết hợp thêm rèm hai lớp và khe đèn LED hắt trần nhiệt độ màu 2700K đến 3000K sẽ tái tạo đúng không khí nghỉ dưỡng của khách sạn 5 sao.</p>

<h3>3. Văn phòng làm việc và phòng giám đốc</h3>

<p>Phòng làm việc lãnh đạo lại ưu tiên sắc xám đá nhiều hơn một chút để tạo cảm giác điềm tĩnh, tập trung và dứt khoát. Chi tiết cách phối bàn Monolith và tủ hậu đèn LED được phân tích sâu tại bài viết <a href="/blog/noi-that-van-phong-giam-doc" class="blog-link">bố trí nội thất văn phòng giám đốc hiện đại</a>.</p>

<h2>5 sai lầm cần tránh khi tự phối màu xám kem tại nhà</h2>

<p>Nhiều chủ nhà tự chọn vật liệu theo cảm tính thường gặp tình trạng thực tế bàn giao bị xỉn màu hoặc thiếu điểm tựa thị giác. Trước khi chốt bảng mẫu vật liệu (Material Board), hãy kiểm tra kỹ 5 nguyên tắc sau:</p>

<ul>
  <li><strong>Lệch nhiệt độ ánh sáng:</strong> Dùng đèn trắng 6500K sẽ biến tường màu kem ấm thành xám tái kém sang; luôn ưu tiên đèn 3000K đến 4000K có chỉ số hoàn màu CRI ≥ 90.</li>
  <li><strong>Thiếu màu tối neo không gian:</strong> Nếu toàn bộ nhà chỉ có kem và xám nhạt, không gian sẽ bị trôi; cần thêm khung cửa nhôm tối màu, kính khói hoặc đá tối làm điểm neo.</li>
  <li><strong>Bỏ qua thử mẫu dưới ánh sáng thật:</strong> Luôn mang tấm mẫu gỗ, đá và vải ra đặt đúng hướng nắng của công trình trước khi sản xuất hàng loạt.</li>
  <li><strong>Quá nhiều bề mặt bóng gương:</strong> Chỉ nên dùng độ bóng nhẹ ở đá sàn hoặc cánh tủ bếp; tường và rèm cần bề mặt lì để giữ sự tĩnh tại.</li>
  <li><strong>Phối phụ kiện rời rạc:</strong> Hãy chọn đồng bộ toàn bộ tay nắm, nẹp vách và khung đèn theo một tông kim loại duy nhất như đồng xước hoặc đen mờ.</li>
</ul>

<h2>Quy trình triển khai nội thất chuẩn bản vẽ tại PH47 DESIGN</h2>

<p>Để sản phẩm bàn giao đạt độ khớp gần như tuyệt đối với phối cảnh 3D, mọi công trình đều đi qua quy trình 4 bước khép kín: khảo sát đo đạc laser, chốt bảng vật liệu mẫu thực tế, sản xuất CNC tại xưởng và lắp đặt giám sát tác giả trực tiếp.</p>

<p>Nếu bạn đang chuẩn bị xây mới hoặc cải tạo căn hộ, hãy khám phá thêm bộ <a href="/san-pham" class="blog-link">sản phẩm nội thất nhà ở PH47 DESIGN</a> hoặc gửi yêu cầu tại trang <a href="/lien-he" class="blog-link">tư vấn thiết kế miễn phí</a> để kiến trúc sư lên phương án mặt bằng và dự toán chi tiết theo diện tích thực tế.</p>`,
    Featured_Image: '/images/project-modern-kitchen-living.webp',
    Featured_Alt: 'Thiết kế nội thất tông xám kem kết hợp đảo bếp đá vân mây và tủ bếp xám đà tại PH47 DESIGN',
    Status: 'published',
    Author: 'KTS. Đ. Phương',
    Author_Role: 'Kiến trúc sư Chủ trì tại PH47 DESIGN',
    Author_Bio:
      'Hơn 8 năm kinh nghiệm thiết kế và chủ trì thi công hơn 120 công trình nhà ở, biệt thự, nhà phố và nội thất cao cấp tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
    Author_Avatar: '',
    FAQ_Items: [
      {
        q: 'Thiết kế nội thất tông xám kem có phù hợp với nhà phố diện tích nhỏ không?',
        a: 'Rất phù hợp. Khi áp dụng tỷ lệ 60% kem sáng làm nền tường và sàn, không gian nhà phố ngang 4 đến 5m sẽ có cảm giác rộng và sáng hơn rõ rệt, đồng thời sắc xám đà ở hệ tủ giúp không gian gọn gàng và sạch sẽ lâu dài.',
      },
      {
        q: 'Nên chọn ánh sáng đèn nhiệt độ màu bao nhiêu cho nội thất xám, nâu đà và kem?',
        a: 'Nhiệt độ màu lý tưởng nhất là 3000K (vàng ấm) cho phòng ngủ, khu vực ăn uống và 4000K (trung tính tự nhiên) cho phòng khách, bếp nấu và bàn làm việc. Nên chọn đèn có chỉ số hoàn màu CRI từ 90 trở lên để màu gỗ và đá lên đúng sắc độ.',
      },
      {
        q: 'Chi phí thi công nội thất trọn gói tông xám kem khoảng bao nhiêu?',
        a: 'Tùy theo loại vật liệu (MDF lõi xanh phủ Melamine/Acrylic hay gỗ tự nhiên, đá nung kết khổ lớn), chi phí thi công nội thất trọn gói thường dao động từ 4,5 đến 8,5 triệu đồng/m² sàn. PH47 DESIGN luôn bóc tách báo giá chi tiết từng hạng mục trước khi ký hợp đồng.',
      },
      {
        q: 'Làm sao để giữ đồ nội thất màu kem luôn sạch và không bị ố vàng?',
        a: 'Bí quyết nằm ở chọn đúng bề mặt vật liệu: mặt bếp và đảo bếp dùng đá nung kết chống thấm, sofa ưu tiên da microfiber hoặc vải dệt chống bám bẩn công nghệ mới, và tường sử dụng sơn lau chùi cao cấp bóng mờ.',
      },
    ],
    References:
      'ArchDaily: Interior Color & Materiality Research | https://www.archdaily.com\nBộ Xây dựng Việt Nam: Quy chuẩn kỹ thuật Quốc gia về Nhà ở | https://moc.gov.vn\nDanh mục Dự án Kiến trúc PH47 DESIGN | /du-an',
    Focus_Keyword: 'thiết kế nội thất tông xám kem',
    SEO_Title: 'Thiết kế nội thất tông xám kem chuẩn sang | PH47 DESIGN',
    SEO_Description:
      'Hướng dẫn thiết kế nội thất tông xám kem kết hợp màu đà ấm áp, công thức phối vật liệu gỗ đá chuẩn kiến trúc và báo giá thi công tại PH47 DESIGN.',
    Canonical_URL: '',
    Robots: 'index, follow',
    TOC_Enabled: true,
    TOC_Max_Level: 3,
    TOC_Default_Open: true,
    TOC_Title: 'Mục lục bài viết',
    Pinned: false,
    SEO_Score: 100,
    Created_at: BASE_TS,
    Updated_at: BASE_TS,
    Published_at: BASE_TS,
  },
  {
    ID: 'POST-SEO02',
    Sort_order: 4,
    Title: 'Thiết kế biệt thự tân cổ điển 3 tầng: Tỷ lệ mặt tiền, công năng & dự toán',
    Slug: 'thiet-ke-biet-thu-tan-co-dien',
    Category_ID: 'CAT-CAMNANG',
    Category_Name: 'Cẩm nang Kiến trúc',
    Category_Slug: 'cam-nang-kien-truc',
    Tags: 'thiết kế biệt thự tân cổ điển, biệt thự 3 tầng đẹp, kiến trúc tân cổ điển đương đại, chi phí xây biệt thự',
    Excerpt:
      'Toàn bộ kinh nghiệm thiết kế biệt thự tân cổ điển 3 tầng bền vững theo thời gian: cách chọn tỷ lệ thức cột, tiết chế phào chỉ, bố trí công năng và dự trù ngân sách.',
    Content_HTML: `<p><strong>Thiết kế biệt thự tân cổ điển</strong> đương đại là sự chắt lọc những tỷ lệ đăng đối chuẩn mực của kiến trúc cổ điển châu Âu, kết hợp công năng mở thoáng đãng cho gia đình hiện đại. Thay vì đắp phù điêu dày đặc gây nặng nề, xu hướng hiện nay ưu tiên phào chỉ sắc nét, sơn tường trắng kem và hệ cửa kính lớn đón gió trời.</p>

<p>Qua thực tế triển khai nhiều công trình như mẫu <a href="/du-an/biet-thu-tan-co-dien-3-tang-mai-kinh" class="blog-link">biệt thự tân cổ điển 3 tầng mái kính sân thượng</a>, đội ngũ <strong>PH47 DESIGN</strong> đúc kết những tiêu chuẩn kỹ thuật quan trọng giúp gia chủ sở hữu ngôi nhà bề thế mà vẫn tối ưu chi phí đầu tư.</p>

<h2>Nguyên tắc vàng trong thiết kế biệt thự tân cổ điển chuẩn tỷ lệ</h2>

<p>Điểm phân biệt một công trình tân cổ điển đẳng cấp với mẫu nhà đắp chỉ rườm rà nằm ở <strong>tỷ lệ hình khối tổng thể</strong>. Ngay từ bước lên phương án mặt đứng, kiến trúc sư phải tính toán chính xác chiều cao từng tầng, độ vươn của sảnh đón và kích thước cột trụ theo quy luật chia nhịp rõ ràng.</p>

<p>Các thông số về mật độ xây dựng, khoảng lùi ranh giới đất và chiều cao tầng luôn cần tuân thủ nghiêm ngặt Quy chuẩn kỹ thuật quốc gia về quy hoạch xây dựng ban hành bởi <a href="https://moc.gov.vn" target="_blank" rel="noopener noreferrer">Bộ Xây dựng Việt Nam</a> nhằm bảo đảm hồ sơ xin phép xây dựng thuận lợi ngay từ đầu.</p>

<h3>1. Tiết chế phào chỉ, tôn vinh đường nét kiến trúc</h3>

<p>Thay cho hoa văn cuộn xoắn dễ bám bụi rêu mốc dưới thời tiết mưa nắng Việt Nam, nên sử dụng hệ chỉ kẻ ngang thân tường, đầu cột vuông tối giản và gờ mái rõ khối. Các chi tiết này tạo bóng đổ cực kỳ sắc nét dưới nắng ban ngày lẫn ánh đèn rọi cột ban đêm.</p>

<h3>2. Phối màu ngoại thất bền bỉ 15 đến 20 năm</h3>

<p>Tông trắng kem kết hợp đá granite tối màu ở bậc tam cấp và lan can sắt mỹ thuật sơn tĩnh điện đen mờ mang lại độ tương phản sang trọng vượt thời gian. Bên trong nhà có thể nối tiếp ngôn ngữ thanh lịch bằng <a href="/blog/thiet-ke-noi-that-tong-xam-kem" class="blog-link">thiết kế nội thất tông xám kem</a> ấm áp.</p>

<h2>Bố trí công năng khoa học cho biệt thự 3 tầng</h2>

<p>Với tổng diện tích sàn khoảng 300 đến 400m², biệt thự 3 tầng đủ rộng để tách biệt rõ ràng không gian tiếp khách trang trọng với khu nghỉ ngơi riêng tư của từng thành viên, đồng thời vẫn có sân vườn và mảng xanh thư giãn trên cao.</p>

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
      <td>Nâng cốt nền tối thiểu 45 đến 75cm (3 đến 5 bậc tam cấp), mở cửa phụ nối sân vườn sau</td>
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

<blockquote>Lời khuyên từ PH47 DESIGN: Đừng tiết kiệm chi phí ở hạng mục chống thấm sân thượng, hệ cửa nhôm kính cách âm và hệ thống điện nước âm tường. Đây là ba thành phần quyết định sự bền vững và thoải mái suốt vòng đời công trình.</blockquote>

<h2>Dịch vụ thiết kế &amp; thi công biệt thự trọn gói tại PH47 DESIGN</h2>

<p>Mỗi mảnh đất đều mang hướng nắng, hướng gió và câu chuyện riêng của gia đình. Tại <strong>PH47 DESIGN</strong>, chúng tôi không sao chép rập khuôn mẫu có sẵn mà kiến tạo phương án độc bản tối ưu công năng, phong thủy khoa học và thẩm mỹ trường tồn.</p>

<p>Mời bạn xem thêm danh mục <a href="/du-an" class="blog-link">công trình biệt thự &amp; nhà phố thực tế</a> hoặc đặt lịch trao đổi trực tiếp qua trang <a href="/lien-he" class="blog-link">liên hệ tư vấn kiến trúc</a> để nhận bộ khái toán chi phí xây dựng sát thực tế nhất.</p>`,
    Featured_Image: '/images/project-neoclassical-villa.webp',
    Featured_Alt: 'Thiết kế biệt thự tân cổ điển 3 tầng mặt tiền trắng kem có sân thượng mái kính bởi PH47 DESIGN',
    Status: 'published',
    Author: 'KTS. Đ. Phương',
    Author_Role: 'Kiến trúc sư Chủ trì tại PH47 DESIGN',
    Author_Bio:
      'Hơn 8 năm kinh nghiệm thiết kế và chủ trì thi công hơn 120 công trình nhà ở, biệt thự, nhà phố và nội thất cao cấp tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
    Author_Avatar: '',
    FAQ_Items: [
      {
        q: 'Diện tích đất tối thiểu bao nhiêu để thiết kế biệt thự tân cổ điển 3 tầng đẹp?',
        a: 'Mặt tiền khu đất lý tưởng nên từ 8m trở lên với tổng diện tích đất từ 150 đến 250m² để đủ khoảng lùi sân vườn, giúp khối kiến trúc tân cổ điển khoe trọn vẻ đăng đối và bề thế.',
      },
      {
        q: 'Thời gian thiết kế bộ hồ sơ biệt thự tân cổ điển mất bao lâu?',
        a: 'Thông thường quá trình từ khảo sát, lên mặt bằng công năng, phối cảnh 3D ngoại thất, triển khai hồ sơ kỹ thuật thi công và 3D nội thất hoàn chỉnh kéo dài khoảng 35 đến 45 ngày làm việc.',
      },
      {
        q: 'Biệt thự tân cổ điển có nên làm mái kính sân thượng không?',
        a: 'Rất nên cân nhắc. Mái kính cường lực khung thép giúp tận dụng sân thượng làm không gian uống trà, trồng cây, che mưa nắng nhưng vẫn giữ ánh sáng tự nhiên và nét hiện đại thanh thoát cho mặt tiền.',
      },
      {
        q: 'Đơn giá thiết kế kiến trúc biệt thự tại PH47 DESIGN được tính thế nào?',
        a: 'Đơn giá thiết kế tại PH47 DESIGN dao động minh bạch từ 100.000 đến 200.000 VNĐ/m² tổng diện tích sàn (tùy phong cách hiện đại, nhà vườn hay tân cổ điển), đã bao gồm phối cảnh 3D, hồ sơ kết cấu, điện nước MEP và hỗ trợ giám sát tác giả. Khách thi công trọn gói còn được ưu đãi giảm trực tiếp phí thiết kế.',
      },
    ],
    References:
      'Bộ Xây dựng Việt Nam: Quy chuẩn kỹ thuật Quốc gia về Quy hoạch Xây dựng | https://moc.gov.vn\nHội Kiến trúc sư Việt Nam: Tạp chí Kiến trúc | https://www.tapchikientruc.com.vn\nCông trình Biệt thự Tân Cổ Điển 3 Tầng PH47 DESIGN | /du-an/biet-thu-tan-co-dien-3-tang-mai-kinh',
    Focus_Keyword: 'thiết kế biệt thự tân cổ điển',
    SEO_Title: 'Thiết kế biệt thự tân cổ điển 3 tầng chuẩn mực | PH47',
    SEO_Description:
      'Kinh nghiệm thiết kế biệt thự tân cổ điển đẹp bền vững: tỷ lệ mặt tiền, phào chỉ tinh giản, bố trí công năng 3 tầng và dự toán chi phí từ PH47 DESIGN.',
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
    Sort_order: 5,
    Title: 'Nội thất văn phòng giám đốc hiện đại: Chuẩn bố cục, vật liệu & ánh sáng',
    Slug: 'noi-that-van-phong-giam-doc',
    Category_ID: 'CAT-NOITHAT',
    Category_Name: 'Xu hướng Nội thất',
    Category_Slug: 'xu-huong-noi-that',
    Tags: 'nội thất văn phòng giám đốc, thiết kế phòng lãnh đạo, bàn giám đốc hiện đại, tủ sách âm tường đèn led',
    Excerpt:
      'Cách thiết kế nội thất văn phòng giám đốc hiện đại với bố cục đối xứng chuẩn mực, bàn Monolith xám đá, hệ tủ âm tường đèn LED ấm và tiêu chuẩn công thái học.',
    Content_HTML: `<p><strong>Nội thất văn phòng giám đốc</strong> không đơn thuần là phòng làm việc cá nhân mà còn là bộ mặt thể hiện tầm vóc, gu thẩm mỹ và sự chuyên nghiệp của cả doanh nghiệp khi đón tiếp đối tác chiến lược. Một phòng lãnh đạo chuẩn mực cần dung hòa ba yếu tố: bố cục uy nghiêm, công thái học thoải mái và bảng màu trầm tĩnh giúp tập trung tối đa.</p>

<p>Từ kinh nghiệm triển khai thực tế dự án <a href="/du-an/van-phong-giam-doc-hien-dai-xam-go" class="blog-link">văn phòng giám đốc đương đại xám gỗ</a>, đội ngũ kiến trúc sư <strong>PH47 DESIGN</strong> chia sẻ bộ tiêu chuẩn thiết kế giúp bạn dễ dàng kiến tạo không gian điều hành đẳng cấp.</p>

<h2>4 yếu tố cốt lõi tạo nên nội thất văn phòng giám đốc đẳng cấp</h2>

<p>Xu hướng phòng giám đốc hiện đại đã rời xa những bộ bàn ghế chạm trổ nặng nề để chuyển sang hình khối kiến trúc phẳng, sắc nét và tinh gọn. Vẻ quyền lực đến từ tỷ lệ không gian rộng thoáng, chất liệu cao cấp và cách xử lý ánh sáng gián tiếp tinh tế.</p>

<h3>1. Bố cục đối xứng &amp; điểm tựa phía sau lưng</h3>

<p>Trong cả kiến trúc học lẫn phong thủy ứng dụng, vị trí bàn làm việc giám đốc luôn cần một mảng tường vững chắc phía sau, lý tưởng nhất là <a href="/san-pham/he-tu-sach-am-tuong-den-led-may-do" class="blog-link">hệ tủ sách âm tường đèn LED hắt ấm</a> thiết kế đối xứng kịch trần. Cách bố trí này vừa tạo khung nền sang trọng khi họp trực tuyến, vừa mở tầm nhìn bao quát ra cửa ra vào và khung cửa sổ đón sáng tự nhiên.</p>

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
      <td>Dài 2200 đến 2600 × Rộng 900 đến 1000 × Cao 750 mm</td>
      <td>Tạo bề thế lãnh đạo, đủ không gian đặt laptop, tài liệu và tiếp ký</td>
    </tr>
    <tr>
      <td><strong>Hệ tủ hậu trưng bày</strong></td>
      <td>Sâu 380 đến 450 mm, cao kịch trần, LED 3000K giấu rãnh</td>
      <td>Lưu trữ hồ sơ gọn gàng, tạo chiều sâu ánh sáng cho bức tường nền</td>
    </tr>
    <tr>
      <td><strong>Độ rọi ánh sáng (Lux)</strong></td>
      <td>400 đến 500 Lux tại mặt bàn, kết hợp ánh sáng tự nhiên bên hông</td>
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

<p>Nếu lạm dụng quá nhiều bề mặt đá hoặc kính lạnh, phòng làm việc rất dễ tạo khoảng cách khi trò chuyện cùng khách hàng. Giải pháp của <strong>PH47 DESIGN</strong> là phối sàn gỗ tông nâu xám trung tính, ghế da màu kem ấm và những mảng nan lam gỗ đứng phía sau tủ sách, tương tự tinh thần của phong cách <a href="/blog/thiet-ke-noi-that-tong-xam-kem" class="blog-link">thiết kế nội thất tông xám kem</a> đang rất được ưa chuộng.</p>

<blockquote>Kinh nghiệm thi công thực tế: Hãy bố trí sẵn hệ thống đi dây âm sàn ngay từ giai đoạn cải tạo phần thô để vị trí trung tâm đặt bàn giám đốc hoàn toàn sạch dây điện, giữ trọn vẻ tinh gọn cho mặt sàn gỗ.</blockquote>

<h2>Lưu ý quan trọng trước khi đặt đóng nội thất phòng lãnh đạo</h2>

<p>Để quá trình thi công diễn ra nhanh gọn và không làm gián đoạn hoạt động điều hành của doanh nghiệp, bạn nên kiểm tra kỹ 4 bước chuẩn bị sau:</p>

<ul>
  <li><strong>Đo đạc chính xác vị trí cửa sổ và họng gió điều hòa:</strong> Tránh để luồng gió lạnh thổi thẳng vào lưng ghế giám đốc hoặc ánh nắng gắt chiếu thẳng vào màn hình.</li>
  <li><strong>Xử lý tiêu âm tường và trần:</strong> Với phòng giám đốc thường xuyên họp kín, nên bổ sung bông khoáng tiêu âm trong vách thạch cao và dùng cửa gỗ lõi đặc có gioăng cao su kín khít.</li>
  <li><strong>Đồng bộ nhận diện thương hiệu tinh tế:</strong> Gắn logo công ty bằng chữ nổi inox xước hoặc sơn tĩnh điện trên mảng tường bên gọn gàng thay vì treo biển quá lớn.</li>
  <li><strong>Đặt thiết kế và thi công trọn bộ tại một đơn vị duy nhất:</strong> Giúp màu vân gỗ của bàn giám đốc, tủ phụ, tủ hậu và ốp vách đồng nhất 100%, không bị lệch tông giữa các xưởng khác nhau.</li>
</ul>

<h2>Thiết kế và thi công văn phòng giám đốc trọn gói tại PH47 DESIGN</h2>

<p>Đội ngũ <strong>PH47 DESIGN</strong> trực tiếp đo đạc, lên phương án 3D sát hiện trạng và sản xuất lắp đặt trọn gói toàn bộ bàn lãnh đạo, hệ tủ âm tường cũng như hệ thống chiếu sáng. Bạn có thể tham khảo ngay các <a href="/san-pham" class="blog-link">sản phẩm nội thất văn phòng và nhà ở</a> hoặc gửi thông tin mặt bằng tại trang <a href="/lien-he" class="blog-link">đăng ký tư vấn nhanh</a> để nhận phương án bố trí tối ưu nhất.</p>`,
    Featured_Image: '/images/project-manager-office.webp',
    Featured_Alt: 'Nội thất văn phòng giám đốc hiện đại với bàn Monolith xám đá và tủ gỗ âm tường đèn LED PH47 DESIGN',
    Status: 'published',
    Author: 'KTS. Đ. Phương',
    Author_Role: 'Kiến trúc sư Chủ trì tại PH47 DESIGN',
    Author_Bio:
      'Hơn 8 năm kinh nghiệm thiết kế và chủ trì thi công hơn 120 công trình nhà ở, biệt thự, nhà phố và nội thất cao cấp tại Tuy Hòa, Phú Yên, Đắk Lắk và toàn quốc.',
    Author_Avatar: '',
    FAQ_Items: [
      {
        q: 'Diện tích phòng giám đốc bao nhiêu mét vuông là hợp lý?',
        a: 'Phòng giám đốc tiêu chuẩn thường từ 25 đến 35m² cho doanh nghiệp vừa và 40 đến 60m² nếu tích hợp thêm bộ sofa tiếp khách lớn hoặc bàn họp nhanh 6 người ngay trong phòng.',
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
        q: 'PH47 DESIGN có nhận thiết kế riêng bàn và tủ giám đốc theo kích thước phòng không?',
        a: 'Có. Toàn bộ bàn giám đốc Monolith và hệ tủ sách âm tường tại PH47 DESIGN đều được đo đạc và sản xuất lắp đặt theo đúng kích thước thực tế, màu sắc và nhu cầu lưu trữ của từng lãnh đạo.',
      },
    ],
    References:
      'OSHA: Computer Workstations & Office Ergonomics Guidelines | https://www.osha.gov\nDự án Văn phòng Giám đốc Hiện đại Xám Gỗ | /du-an/van-phong-giam-doc-hien-dai-xam-go\nSản phẩm Bàn Giám Đốc Khối Monolith PH47 DESIGN | /san-pham/ban-giam-doc-monolith-xam-da',
    Focus_Keyword: 'nội thất văn phòng giám đốc',
    SEO_Title: 'Nội thất văn phòng giám đốc hiện đại sang trọng | PH47',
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
