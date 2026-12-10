/**
 * PH47 DESIGN — Architectural Feng Shui Purpose Silo (Hub & Spoke SEO Architecture)
 * 4 Indexable URLs (x6 Languages = 24 localized pages, zero duplicate content):
 *  - Hub:      /phong-thuy                       (Default hub — pre-selects 'build' seamlessly)
 *  - Spoke 1:  /phong-thuy/xay-nha-moi           (Build New / Buy Home — strict Tam Tai / Kim Lâu / Hoang Ốc)
 *  - Spoke 2:  /phong-thuy/sua-nha-cai-tao       (Major Renovation — structural changes, facade, facade/age check + existing-home fixes)
 *  - Spoke 3:  /phong-thuy/noi-that-phong-thuy   (Interior Fit-out / Light Refresh — no heavy Kim Lâu block, focus on non-structural interior cures & bespoke furniture)
 */

function pick(obj, lang = 'vi') {
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  return obj[lang] || obj.vi || obj.en || ''
}

export const FENG_SHUI_PURPOSES = [
  {
    key: 'build',
    slug: 'xay-nha-moi',
    basePath: '/phong-thuy/xay-nha-moi',
    requiresStrictAgeCheck: true,
    shortLabel: {
      vi: 'Xây nhà mới / Mua nhà',
      en: 'New Build / Home Purchase',
      zh: '新建住宅 / 置业选房',
      ko: '신축 / 매매·분양',
      ja: '新築・物件購入',
      de: 'Neubau / Immobilienkauf',
    },
    mobileLabel: {
      vi: 'Xây nhà mới',
      en: 'New Build',
      zh: '新建住宅',
      ko: '신축·매매',
      ja: '新築・購入',
      de: 'Neubau',
    },
    shortDesc: {
      vi: 'Chọn hướng đất/cửa từ đầu & xem kỹ tuổi động thổ (Tam Tai · Kim Lâu · Hoang Ốc)',
      en: 'Optimal orientation from scratch & strict groundbreaking year audit',
      zh: '从零选定大吉朝向并严审动土建房年份',
      ko: '처음부터 길방 선정 및 착공 길년 정밀 진단',
      ja: '最良方位の選定と着工吉年の厳密チェック',
      de: 'Optimale Grundausrichtung & Baujahr-Prüfung',
    },
    eyebrow: {
      vi: 'PHONG THỦY XÂY NHÀ MỚI & ĐỘNG THỔ',
      en: 'NEW BUILD & GROUNDBREAKING FENG SHUI',
      zh: '新建住宅与动土风水指南',
      ko: '신축 주택 및 착공 풍수 진단',
      ja: '新築・着工の建築風水スタジオ',
      de: 'FENG SHUI FÜR NEUBAU & HAUSKAUF',
    },
    title: {
      vi: 'Xem Tuổi & Hướng Xây Nhà Mới Chuẩn Bát Trạch',
      en: 'New Home Orientation & Auspicious Construction Year Studio',
      zh: '新建住宅朝向与建房吉年专业测算',
      ko: '신축 주택 방향 및 건축 길년 맞춤 진단',
      ja: '新築住宅の方位と着工吉年・建築風水診断',
      de: 'Ausrichtung & Baujahr-Analyse für Ihren Neubau',
    },
    subtitle: {
      vi: 'Tra cứu hướng cửa chính, phân khu công năng biệt thự – nhà phố, tính cách bản mệnh và kiểm tra chi tiết Tam Tai · Kim Lâu · Hoang Ốc trước khi động thổ.',
      en: 'Evaluate plot & facade direction, architectural zoning, homeowner character, and classical construction timing before breaking ground.',
      zh: '精准测算独栋别墅与住宅大门朝向、功能分区、命格气质及动土建房吉年。',
      ko: '착공 전 대지·현관 방향, 공간 조닝, 건축주 기질 및 건축 길년을 한 번에 진단합니다.',
      ja: '着工前に玄関方位・間取りゾーニング・住まい手の気質と着工吉年を総合診断します。',
      de: 'Prüfen Sie Grundstücks- und Eingangsausrichtung, Raumzonierung und das ideale Baujahr vor Baustart.',
    },
    seoTitle: {
      vi: 'Xem Tuổi & Hướng Xây Nhà Mới (Tam Tai · Kim Lâu · Hoang Ốc) | PH47 DESIGN',
      en: 'New Build Feng Shui Orientation & Construction Year Check | PH47 DESIGN',
      zh: '新建住宅风水朝向与动土吉年测算 | PH47 DESIGN',
      ko: '신축 주택 풍수 방향 및 착공 길년 진단 | PH47 DESIGN',
      ja: '新築住宅の建築風水・玄関方位と着工吉年診断 | PH47 DESIGN',
      de: 'Neubau Feng Shui: Ausrichtung & Baujahr prüfen | PH47 DESIGN',
    },
    seoDescription: {
      vi: 'Công cụ xem hướng xây nhà mới, chọn tuổi động thổ chuẩn Bát Trạch Minh Cảnh cho 1 người hoặc cặp đôi — gợi ý bố trí cửa, bếp, phòng ngủ và bảng vật liệu kiến trúc PH47 DESIGN.',
      en: 'Interactive new-build Feng Shui tool: calculate Kua directions, couple compatibility, and auspicious construction years with PH47 DESIGN architectural guidance.',
      zh: 'PH47 DESIGN 新建住宅风水测算工具：支持单人与夫妻合测大门朝向、动土吉年与空间布局。',
      ko: 'PH47 DESIGN 신축 풍수 진단: 단독·부부 기준 길방, 건축 길년 및 공간 배치 가이드 제공.',
      ja: 'PH47 DESIGN 新築建築風水ツール：個人・夫婦の吉方位、着工吉年、間取り指針を即時診断。',
      de: 'Interaktives Neubau-Feng-Shui von PH47 DESIGN: Himmelsrichtungen, Baujahr und Raumkonzept für Einzelpersonen & Paare.',
    },
    faqs: {
      vi: [
        {
          q: 'Xây nhà mới năm bị phạm Kim Lâu hoặc Hoang Ốc có xây được không?',
          a: 'Khi xây mới có động thổ đào móng và đổ mái, gia chủ nên tránh năm phạm Kim Lâu / Hoang Ốc. Nếu kế hoạch tài chính đã sẵn sàng, bạn có thể hoàn thiện hồ sơ thiết kế kiến trúc 3D trước và mượn tuổi người hợp để làm lễ động thổ, hoặc chờ năm đẹp gần nhất được hệ thống gợi ý.',
        },
        {
          q: 'Cặp vợ chồng khác nhóm Đông – Tây Tứ Mệnh khi xây nhà mới nên chọn hướng theo ai?',
          a: 'Thông thường ưu tiên hướng cửa chính theo người đứng vai trò Chủ nhà chính (hoặc chọn chế độ Đồng chủ nhà 50/50 để né tuyệt đối cung Tuyệt Mệnh của cả hai), sau đó KTS xoay hướng bếp, phòng ngủ Master và bàn làm việc để bổ trợ cho người còn lại.',
        },
        {
          q: 'Đất đã mua sẵn nhưng hướng chưa đẹp có nên xây mới không?',
          a: 'Hoàn toàn xây đẹp và ở vượng khí được. Kiến trúc sư xử lý ngay từ bản vẽ mặt bằng: bố trí sảnh đệm (Foyer) + lam gỗ đổi luồng khí vào nhà, đặt tọa bếp ở cung xấu nhìn về hướng tốt và mở thêm cửa trượt sân vườn/giếng trời về hướng Sinh Khí.',
        },
      ],
      en: [
        {
          q: 'Can I build a new home if the planned year shows a timing caution?',
          a: 'For ground-up construction involving excavation and roofing, traditional practice favors an auspicious year. Many homeowners finalize architectural drawings first and schedule groundbreaking in the nearest ideal year or appoint a compatible family proxy.',
        },
        {
          q: 'How do couples in opposite East/West Kua groups orient a new build?',
          a: 'Select the primary homeowner or 50/50 Co-owner mode so the main facade avoids severe clashes for either partner, then orient the master suite, kitchen, and study to empower the second partner.',
        },
      ],
      zh: [
        {
          q: '建房年份有禁忌时还能推进新建计划吗？',
          a: '新建动土建议优先择吉年；若计划紧迫，可先完成建筑施工图与3D设计，择最近吉年动土或请合年亲友代办动土仪式。',
        },
      ],
      ko: [
        {
          q: '건축 예정 연도에 주의 요소가 있으면 신축을 미뤄야 하나요?',
          a: '기초 토목과 골조 공사가 포함된 신축은 길년을 우선하는 것이 좋습니다. 설계와 인허가를 먼저 진행하고 가까운 길년에 착공하는 전략을 권장합니다.',
        },
      ],
      ja: [
        {
          q: '新築予定年に注意点がある場合、どう進めるべきですか？',
          a: '基礎工事を伴う新築では吉年を優先するのが理想です。設計・確認申請を先に進め、直近の吉年に合わせて着工するスケジュールが安心です。',
        },
      ],
      de: [
        {
          q: 'Kann ich trotz eines vorsichtigen Baujahres neu bauen?',
          a: 'Bei einem Neubau empfiehlt es sich, Entwurf und Genehmigung vorab fertigzustellen und den eigentlichen Baustart idealerweise in das nächste günstige Jahr zu legen.',
        },
      ],
    },
  },
  {
    key: 'renovate',
    slug: 'sua-nha-cai-tao',
    basePath: '/phong-thuy/sua-nha-cai-tao',
    requiresStrictAgeCheck: true,
    shortLabel: {
      vi: 'Sửa nhà / Cải tạo lớn',
      en: 'Major Renovation & Remodel',
      zh: '旧房翻新 / 结构改造',
      ko: '주택 리모델링 / 대수선',
      ja: 'リフォーム・大規模改修',
      de: 'Umbau & Kernsanierung',
    },
    mobileLabel: {
      vi: 'Sửa & Cải tạo',
      en: 'Renovation',
      zh: '旧房改造',
      ko: '리모델링',
      ja: 'リフォーム',
      de: 'Umbau',
    },
    shortDesc: {
      vi: 'Đập tường, nâng tầng, sửa mặt tiền — xem tuổi sửa nhà & giải pháp hóa giải hiện trạng',
      en: 'Structural remodeling, facade & zoning fixes — age check & existing-home remedies',
      zh: '拆墙改造、立面翻新与户型重组 — 审年并化解现有朝向不足',
      ko: '구조 변경·외관 개선·동선 재구성 — 수선 길년 및 기존 집 보완',
      ja: '間取り変更・外装改修・既存住宅の課題解決と改修吉年チェック',
      de: 'Grundriss-Umbau, Fassade & gezielte bauliche Optimierung',
    },
    eyebrow: {
      vi: 'PHONG THỦY SỬA NHÀ & CẢI TẠO KIẾN TRÚC',
      en: 'HOME RENOVATION & REMODELING FENG SHUI',
      zh: '旧房翻新与空间改造风水',
      ko: '주택 리모델링 및 개조 풍수',
      ja: 'リフォーム・リノベーション建築風水',
      de: 'FENG SHUI FÜR UMBAU & SANIERUNG',
    },
    title: {
      vi: 'Xem Tuổi Sửa Nhà & Cải Tạo Không Gian Chuẩn Phong Thủy',
      en: 'Home Renovation Timing & Architectural Remodeling Feng Shui',
      zh: '旧房翻新择年与建筑改造风水测算',
      ko: '집 수리·리모델링 길년 및 공간 개선 풍수 진단',
      ja: 'リフォーム時期・間取り改修の建築風水診断',
      de: 'Feng Shui für Hausumbau, Sanierung & Grundriss-Optimierung',
    },
    subtitle: {
      vi: 'Kiểm tra tuổi sửa nhà lớn (đập tường, nâng tầng, đổi mái, sửa mặt tiền), hóa giải hướng nhà cũ chưa hợp tuổi và tái cấu trúc công năng bếp – phòng ngủ – thông gió.',
      en: 'Audit major renovation timing (structural walls, roof, facade), cure existing orientation limitations, and re-zone kitchens, bedrooms, and airflow.',
      zh: '专业评估结构改造与翻新年份，针对既有朝向不足给出玄关、厨卫与采光重组方案。',
      ko: '벽체 철거·외관 변경 등 대수선 길년을 확인하고 기존 주택의 방향·동선 한계를 건축적으로 보완합니다.',
      ja: '構造変更や水回り移設を伴うリノベーションの時期判定と、既存住まいの気流・方位改善を提案します。',
      de: 'Prüfen Sie Sanierungs-Timing und lösen Sie bestehende Grundriss- oder Ausrichtungsschwächen architektonisch.',
    },
    seoTitle: {
      vi: 'Xem Tuổi Sửa Nhà & Cải Tạo Nhà Cũ Chuẩn Phong Thủy | PH47 DESIGN',
      en: 'Home Renovation Feng Shui & Remodeling Timing Check | PH47 DESIGN',
      zh: '旧房翻新改造风水与择年测算 | PH47 DESIGN',
      ko: '주택 리모델링·집 수리 풍수 및 길년 진단 | PH47 DESIGN',
      ja: 'リフォーム・リノベーション風水と改修時期診断 | PH47 DESIGN',
      de: 'Hausumbau & Sanierung Feng Shui Check | PH47 DESIGN',
    },
    seoDescription: {
      vi: 'Xem tuổi sửa nhà có phạm Tam Tai, Kim Lâu, Hoang Ốc không và nhận giải pháp cải tạo mặt bằng, đổi bếp, mở giếng trời, hóa giải hướng nhà cũ từ KTS PH47 DESIGN.',
      en: 'Check if your renovation year requires age precautions and discover practical architectural remodeling cures for existing houses and apartments.',
      zh: '测算旧房翻新是否适合当年动工，获取 PH47 DESIGN 针对门厅、厨房与卧室的建筑改造化解建议。',
      ko: '집 수리·리모델링 시 나이 길흉을 확인하고 기존 주택에 맞춘 실용적인 건축 보완 솔루션을 확인하세요.',
      ja: '大規模リフォームの時期確認と、既存住宅の玄関・キッチン・寝室を整える建築風水アドバイス。',
      de: 'Prüfen Sie Timing & konkrete bauliche Lösungen für Umbau, Grundriss-Neugestaltung und Raumharmonie.',
    },
    faqs: {
      vi: [
        {
          q: 'Sửa nhà có cần xem tuổi Tam Tai, Kim Lâu, Hoang Ốc không?',
          a: 'Nếu sửa chữa lớn có động đến kết cấu chịu lực, đập tường ngăn chính, đổ thêm sàn/nâng tầng, lợp lại mái hoặc thay đổi vị trí cửa chính thì NÊN xem kỹ tuổi như khi xây mới (hoặc mượn tuổi). Ngược lại, nếu chỉ sơn sửa, thay nội thất rời, ốp lát nhẹ thì không cần quá nặng nề — bạn có thể chuyển sang chế độ "Làm Nội thất / Sửa nhẹ".',
        },
        {
          q: 'Nhà cũ hướng xấu không đập đi xây lại được thì cải tạo thế nào cho vượng khí?',
          a: 'Kiến trúc sư PH47 thường xử lý cực hiệu quả bằng 4 bước: (1) Thiết kế sảnh đệm + vách lam gỗ/kính sọc bẻ luồng khí từ cửa vào hướng tốt; (2) Chỉnh lại trục bếp về thế "Tọa hung hướng cát"; (3) Bổ sung giếng trời/cửa phụ lấy sáng tự nhiên; (4) Dùng bảng màu vật liệu trung hòa Ngũ Hành.',
        },
        {
          q: 'Cải tạo lại bếp và nhà vệ sinh khi sửa nhà cần tránh điều gì nhất?',
          a: 'Tránh đặt bếp đối diện trực tiếp cửa chính hoặc cửa nhà vệ sinh, tránh để bếp dựa vào khoảng trống cửa sổ kính phía sau, và đảm bảo bếp đứng ở cung xấu quay mặt về một trong 4 hướng tốt của gia chủ.',
        },
      ],
      en: [
        {
          q: 'Does home renovation require checking Tam Tai, Kim Lau, and Hoang Oc?',
          a: 'Major structural renovations—removing load-bearing walls, adding floors, replacing roofs, or moving main doors—benefit from checking the year carefully. Light cosmetic updates and interior fit-outs do not require strict groundbreaking restrictions.',
        },
        {
          q: 'How can an older home with an unfavorable facing be improved through renovation?',
          a: 'Create an architectural entry foyer with timber slats or fluted glass to redirect airflow, reposition the stove to face an auspicious sector, add natural daylight wells, and harmonize tones via Five-Element materiality.',
        },
      ],
      zh: [
        {
          q: '旧房翻新一定要避开动土禁忌年份吗？',
          a: '若涉及拆改承重结构、加层、换屋顶或改大门位置，建议参照建房吉年；若仅为局部软装翻新与定制柜体，则无需过度顾虑。',
        },
      ],
      ko: [
        {
          q: '집을 수리할 때도 건축 길년을 따져야 하나요?',
          a: '구조 변경, 증축, 지붕·현관 위치 변경 등 대수선은 길년을 살피는 것이 좋습니다. 도배·마감·가구 교체 중심의 가벼운 인테리어는 부담 없이 진행하셔도 됩니다.',
        },
      ],
      ja: [
        {
          q: 'リフォームでも建築吉年を気にする必要がありますか？',
          a: '増築・屋根改修・玄関移動など構造に及ぶ大規模改修は時期を確認するのが安心です。内装仕上げや造作家具中心の軽改修は厳格な制限は不要です。',
        },
      ],
      de: [
        {
          q: 'Wann ist das Baujahr bei einer Renovierung relevant?',
          a: 'Bei Kernsanierungen mit Eingriffen in Statik, Dach oder Haupteingang lohnt sich der Timing-Check; bei reiner Innenraum-Modernisierung ist er deutlich entspannter.',
        },
      ],
    },
  },
  {
    key: 'interior',
    slug: 'noi-that-phong-thuy',
    basePath: '/phong-thuy/noi-that-phong-thuy',
    requiresStrictAgeCheck: false,
    shortLabel: {
      vi: 'Làm Nội thất / Sửa nhẹ',
      en: 'Interior Fit-Out / Refresh',
      zh: '室内软装 / 定制家具',
      ko: '인테리어 / 맞춤 가구',
      ja: '内装・オーダー家具',
      de: 'Interior & Möbel-Design',
    },
    mobileLabel: {
      vi: 'Làm Nội thất',
      en: 'Interior',
      zh: '室内软装',
      ko: '인테리어',
      ja: '内装・家具',
      de: 'Interior',
    },
    shortDesc: {
      vi: 'Thiết kế thi công nội thất, thay bếp, sơn sửa không động kết cấu nên không cần kiêng nặng Kim Lâu, Hoang Ốc',
      en: 'Bespoke furniture, cabinetry & finishes without structural work — relaxed timing, high interior impact',
      zh: '不拆主体结构的全屋定制与软装升级 — 无需严忌动土年，聚焦色彩材质与布局',
      ko: '구조 변경 없는 인테리어·맞춤 가구 — 건축 흉년 부담 없이 색감·자재·배치 최적화',
      ja: '構造を触らない内装・造作家具 — 着工制限に縛られず配色・素材・配置を最適化',
      de: 'Maßmöbel, Farben & Raumkonzept ohne Umbau — flexibel im Timing, stark in der Wirkung',
    },
    eyebrow: {
      vi: 'PHONG THỦY NỘI THẤT & CẢI TẠO NHẸ (KHÔNG ĐẬP PHÁ)',
      en: 'INTERIOR DESIGN & BESPOKE FIT-OUT FENG SHUI',
      zh: '室内设计、全屋定制与轻改造风水',
      ko: '인테리어·맞춤 가구 풍수 디자인 스튜디오',
      ja: 'インテリア・オーダー家具 建築風水スタジオ',
      de: 'INTERIOR-DESIGN & MATERIAL-FENG-SHUI',
    },
    title: {
      vi: 'Phong Thủy Nội Thất & Bố Trí Phòng Hợp Bản Mệnh',
      en: 'Interior Feng Shui, Room Layout & Bespoke Material Palette',
      zh: '室内风水布局、定制材质与色彩和谐测算',
      ko: '맞춤 인테리어 풍수, 가구 배치 및 컬러·자재 가이드',
      ja: '本命に調和するインテリア風水・家具配置と素材カラー',
      de: 'Interior-Feng-Shui: Möbel-Ausrichtung, Licht & Materialien',
    },
    subtitle: {
      vi: 'Dành riêng cho khách nhận bàn giao căn hộ, thiết kế thi công nội thất nhà ở hoặc làm mới nhà đang ở: tập trung hóa giải không đập phá, xoay bếp, đầu giường, chọn màu vật liệu và ánh sáng 3000K.',
      en: 'Tailored for condo handovers, bespoke cabinetry, and non-structural refreshes: non-invasive directional cures, bed & kitchen tuning, curated materials, and warm 3000K lighting.',
      zh: '专为精装交付公寓、全屋定制与轻改造业主打造：聚焦无损化解、床头与厨电朝向、材质配色与暖光氛围。',
      ko: '아파트 입주 인테리어와 맞춤 가구 고객을 위해 구조 변경 없는 보완법, 침대·주방 배치, 마감재 컬러를 제안합니다.',
      ja: 'マンション引き渡しや内装リフォーム向けに、構造を壊さず整える家具配置・キッチン・寝室・素材配色をご提案します。',
      de: 'Speziell für Wohnungsübernahmen & Interior-Design: Ausrichtung von Bett & Küche, Raumteiler, Materialien und Licht ohne Umbau.',
    },
    seoTitle: {
      vi: 'Phong Thủy Nội Thất, Màu Sắc & Bố Trí Phòng Hợp Mệnh | PH47 DESIGN',
      en: 'Interior Feng Shui, Bespoke Finishes & Room Layout | PH47 DESIGN',
      zh: '室内风水配色、定制材质与房间布局指南 | PH47 DESIGN',
      ko: '인테리어 풍수, 공간 배치 및 맞춤 마감재 컬러 | PH47 DESIGN',
      ja: 'インテリア風水・素材カラーと家具レイアウト診断 | PH47 DESIGN',
      de: 'Interior Feng Shui: Raumkonzept & Materialpalette | PH47 DESIGN',
    },
    seoDescription: {
      vi: 'Làm nội thất / sửa nhẹ có cần xem Kim Lâu Hoang Ốc không? Tra cứu hướng đặt đầu giường, bếp, bàn làm việc, vách lam hóa giải hướng và bảng vật liệu nội thất hợp mệnh tại PH47 DESIGN.',
      en: 'Non-structural interior Feng Shui guide: bedhead, stove, desk alignment, bespoke screens, and Five-Element material palettes curated by PH47 DESIGN.',
      zh: '全屋定制与轻改造需要看动土忌年吗？立即获取 PH47 DESIGN 专属室内布局与材质配色建议。',
      ko: '구조 변경 없는 인테리어 시 길년 기준과 침실·주방·서재 배치 및 맞춤 마감재 가이드를 확인하세요.',
      ja: '内装・オーダー家具で着工吉年は必要？ベッド・キッチン配置と本命に合う素材カラーを即時診断。',
      de: 'Interior-Feng-Shui ohne Umbau: Bett-, Küchen- und Arbeitsplatz-Ausrichtung sowie harmonische Materialpaletten.',
    },
    faqs: {
      vi: [
        {
          q: 'Làm nội thất hoặc sửa nhẹ nhà đang ở có cần kiêng Tam Tai, Kim Lâu, Hoang Ốc không?',
          a: 'KHÔNG cần quá nặng nề như khi động thổ xây mới. Vì thiết kế thi công nội thất nhà ở, thay tủ bếp, sơn tường, lát sàn hay lắp vách trang trí không tác động vào móng và kết cấu mái, bạn hoàn toàn có thể làm ngay trong năm nay, chỉ cần chọn ngày giờ đẹp khởi công nhẹ hoặc nhập trạch là trọn vẹn.',
        },
        {
          q: 'Căn hộ chung cư đã bàn giao sẵn cửa và ban công phạm hướng xấu thì hóa giải bằng nội thất thế nào?',
          a: 'Rất dễ xử lý mà không cần đập phá: bố trí hệ tủ giày kết hợp vách lam gỗ hoặc kính sọc ngay sảnh vào để chặn luồng khí xuyên thẳng ra ban công, lắp rèm 2 lớp điều tiết ánh sáng, xoay đầu giường Master về cung Thiên Y và dùng hệ màu vật liệu tương sinh với bản mệnh gia chủ.',
        },
        {
          q: 'Vợ chồng khắc mệnh Ngũ Hành thì chọn màu nội thất ra sao cho sang mà vẫn hợp phong thủy?',
          a: 'Dùng "Hành trung gian cầu nối" làm màu nền chủ đạo (sơn tường, đá sàn, rèm, sofa lớn — thường là kem đá vôi, xám greige hoặc gỗ ấm rất sang trọng), sau đó điểm xuyết sắc độ của từng người qua gối tựa, tranh nghệ thuật, nẹp đồng và đèn trang trí.',
        },
      ],
      en: [
        {
          q: 'Do I need to avoid Kim Lau or Hoang Oc for interior fit-out and furniture installation?',
          a: 'No strict groundbreaking prohibition applies when you are not altering foundations, roofs, or load-bearing structure. You can proceed with bespoke interiors anytime by picking a calm move-in date and focusing on layout & materials.',
        },
        {
          q: 'How can interior design cure an unfavorable condo entry or balcony without demolition?',
          a: 'Pair an entry shoe cabinet with fluted glass or timber slats to soften direct door-to-balcony sightlines, layer sheer and blackout drapery, align the master bedhead to your Health sector, and use element-matched warm finishes.',
        },
      ],
      zh: [
        {
          q: '只做全屋定制与轻装修需要忌讳建房年份吗？',
          a: '不涉及动土、拆主体墙与改屋顶的室内定制无需过度顾虑建房忌年，择吉日开工与入住、聚焦室内布局与材质调和即可。',
        },
      ],
      ko: [
        {
          q: '가구 제작이나 부분 인테리어도 건축 흉년을 피해야 하나요?',
          a: '기초 토목이나 구조 변경이 없는 인테리어·맞춤 가구는 건축 흉년 제약이 크지 않습니다. 좋은 날을 잡아 진행하시고 가구 배치와 마감재 조화에 집중하세요.',
        },
      ],
      ja: [
        {
          q: '構造を触らない内装工事や家具設置も着工吉年を気にするべきですか？',
          a: '基礎や躯体を変更しない内装・オーダー家具は厳格な着工制限は不要です。家具の向き・照明・素材カラーの調和に注力するのが最も効果的です。',
        },
      ],
      de: [
        {
          q: 'Muss ich für Interior-Design und Maßmöbel auf das Baujahr achten?',
          a: 'Ohne bauliche Eingriffe in Fundament oder Dach gelten keine strengen Baujahr-Einschränkungen. Entscheidend sind Raumaufteilung, Lichtstimmung und Materialharmonie.',
        },
      ],
    },
  },
]

export function getFengShuiPurposeBySlug(slug = '') {
  const clean = String(slug || '').trim().toLowerCase()
  return FENG_SHUI_PURPOSES.find((p) => p.slug === clean) || null
}

export function getFengShuiPurposeByKey(key = 'build') {
  const clean = String(key || 'build').trim().toLowerCase()
  return FENG_SHUI_PURPOSES.find((p) => p.key === clean) || FENG_SHUI_PURPOSES[0]
}

export function resolveFengShuiRouteMeta(basePath = '') {
  const raw = String(basePath || '').trim()
  if (!raw) return null
  const clean = raw.replace(/\/+$/, '')
  if (!clean) return null
  if (clean === '/phong-thuy') {
    return { isHub: true, basePath: '/phong-thuy', purpose: null }
  }
  const match = clean.match(/^\/phong-thuy\/([a-z0-9-]+)$/i)
  if (!match) return null
  const purpose = getFengShuiPurposeBySlug(match[1])
  if (!purpose) return null
  return { isHub: false, basePath: purpose.basePath, purpose }
}

/**
 * Generates an actionable, purpose-specific Architectural / Renovation / Interior Checklist
 * tailored to the user's exact direction result, Kua profile, and property type.
 */
export function buildPurposeActionChecklist({
  purposeKey = 'build',
  propertyType = 'house',
  dirEval,
  primaryPerson,
  bedroomTargetDir,
  coupleAnalysis = null,
  lang = 'vi',
}) {
  if (!primaryPerson) return []
  const needsCure = dirEval && !['great', 'good'].includes(dirEval.status)
  const bestDir = primaryPerson.bestDir?.dirLabel || ''
  const bedDir = bedroomTargetDir?.dirLabel || primaryPerson.healthDir?.dirLabel || ''
  const kitchenBase = primaryPerson.kitchenBaseDir?.dirLabel || ''
  const elName = primaryPerson.elementLabel || ''
  const bridgeName = coupleAnalysis?.bridgeElement ? pick(coupleAnalysis.bridgeElement.label, lang) : ''

  if (purposeKey === 'interior') {
    return [
      {
        priority: pick({ vi: 'Ưu tiên 1 · Sảnh vào', en: 'Priority 1 · Entryway', zh: '优先 1 · 玄关', ko: '우선 1 · 현관', ja: '優先1・玄関', de: 'Priorität 1 · Entrée' }, lang),
        title: needsCure
          ? pick({ vi: 'Vách lam gỗ / Kính sọc điều khí (Không đập phá)', en: 'Timber Slat or Fluted-Glass Airflow Screen', zh: '木格栅 / 长虹玻璃无损引气隔断', ko: '우드 루버·플루티드 글래스 파티션', ja: '木ルーバー・リブガラスで気流調整', de: 'Holzlamellen- oder Riffelglas-Raumteiler' }, lang)
          : pick({ vi: 'Tủ giày kịch trần & Đèn sảnh ấm đón khí', en: 'Flush Entry Cabinetry & Warm Welcome Lighting', zh: '通顶隐形玄关柜与暖色迎宾灯', ko: '빌트인 현관장 및 따뜻한 웰컴 조명', ja: '天井高シューズ収納と暖色玄関照明', de: 'Flächenbündige Garderobe & warmes Entrée-Licht' }, lang),
        detail: needsCure
          ? pick({
              vi: `Đặt hệ tủ giày liền vách lam CNC hoặc kính sọc ngay lối vào để làm dịu luồng khí và dẫn nhẹ hướng sinh hoạt về cung ${bestDir}.`,
              en: `Combine a sleek entry cabinet with timber slats or fluted glass to soften entry flow and subtly direct movement toward ${bestDir}.`,
              zh: `入户采用定制鞋柜结合木格栅或长虹玻璃，无需拆墙即可柔化气场并引导动线朝向${bestDir}。`,
              ko: `현관 신발장과 우드 루버·유리 가벽을 일체형으로 구성해 동선을 ${bestDir} 방향으로 부드럽게 유도하세요.`,
              ja: `シューズ収納と木格子・リブガラスを一体設計し、壊さず穏やかに${bestDir}方向へ気流を導きます。`,
              de: `Garderobe mit feinen Holzlamellen oder Riffelglas kombinieren, um den Raumfluss sanft Richtung ${bestDir} zu lenken.`,
            }, lang)
          : pick({
              vi: `Giữ lối vào rộng thoáng, tránh để gương soi đối diện thẳng cửa chính; dùng đèn hắt 3000K tạo cảm giác tinh tế ngay khi bước vào nhà.`,
              en: `Keep the foyer uncluttered, avoid mirrors facing the entry door directly, and layer 3000K indirect lighting for a serene first impression.`,
              zh: `保持入户开阔整洁，避免镜子正对大门，用 3000K 间接灯光营造温润归家仪式感。`,
              ko: `현관을 깔끔하게 유지하고 정면 거울을 피하며 3000K 간접 조명으로 품격 있는 첫인상을 연출하세요.`,
              ja: `玄関をすっきり保ち正面の鏡を避け、3000Kの間接照明で上質な迎え入れ空間を整えます。`,
              de: `Entrée klar und offen halten, Spiegel nicht direkt gegenüber der Tür platzieren, warmes 3000K-Licht einsetzen.`,
            }, lang),
      },
      {
        priority: pick({ vi: 'Ưu tiên 2 · Bếp & Phòng ngủ', en: 'Priority 2 · Kitchen & Master', zh: '优先 2 · 厨卧核心', ko: '우선 2 · 주방·안방', ja: '優先2・キッチンと寝室', de: 'Priorität 2 · Küche & Schlafzimmer' }, lang),
        title: pick({ vi: 'Xoay hướng đảo bếp & Tựa đầu giường Master', en: 'Align Kitchen Island & Master Bedhead', zh: '精调厨电朝向与主卧床头', ko: '주방 조리대·안방 헤드보드 방향 정렬', ja: 'キッチン向きと主寝室ヘッドボード調整', de: 'Küchen- & Bettkopf-Ausrichtung' }, lang),
        detail: pick({
          vi: `Bố trí đầu giường tựa tường vững về hướng ${bedDir}, tránh dầm trần đè giường; tủ bếp chữ L/đảo bếp tối ưu hướng đứng nấu nhìn về ${bestDir}.`,
          en: `Anchor the master bedhead against a solid wall toward ${bedDir} away from overhead beams; orient kitchen cooking sightlines toward ${bestDir}.`,
          zh: `主卧床头靠实墙朝向${bedDir}并避开横梁压顶；L型或岛台厨房操作面向${bestDir}更顺畅。`,
          ko: `안방 침대 헤드는 ${bedDir} 방향의 단단한 벽면에 배치하고, 주방 조리 시선은 ${bestDir}을 향하게 계획하세요.`,
          ja: `主寝室は梁を避け${bedDir}側の安定した壁へベッドを配置し、キッチンは${bestDir}向きを優先します。`,
          de: `Hauptbett an ruhiger Wand Richtung ${bedDir} ohne Deckenbalken darüber; Kochbereich idealerweise Richtung ${bestDir} ausrichten.`,
        }, lang),
      },
      {
        priority: pick({ vi: 'Ưu tiên 3 · Vật liệu & Ánh sáng', en: 'Priority 3 · Materials & Light', zh: '优先 3 · 材质光影', ko: '우선 3 · 소재·조명', ja: '優先3・素材と照明', de: 'Priorität 3 · Material & Licht' }, lang),
        title: bridgeName
          ? pick({ vi: `Phối màu cầu nối hành ${bridgeName} & Đèn 3000K`, en: `Bridge Palette (${bridgeName}) & 3000K Warmth`, zh: `以${bridgeName}色系通关协调与 3000K 灯光`, ko: `${bridgeName} 중화 톤 및 3000K 온백색 조명`, ja: `${bridgeName}の調和カラーと3000K照明`, de: `Verbindende ${bridgeName}-Töne & 3000K-Licht` }, lang)
          : pick({ vi: `Bảng vật liệu hợp mệnh ${elName} & Rèm 2 lớp`, en: `${elName}-Aligned Finishes & Layered Drapes`, zh: `契合${elName}行材质与双层窗帘`, ko: `${elName} 오행 맞춤 마감재 및 이중 커튼`, ja: `${elName}に調和する内装材と二重カーテン`, de: `${elName}-Materialien & doppellagige Vorhänge` }, lang),
        detail: pick({
          vi: `Ưu tiên hoàn thiện mờ tinh tế (đá vân mây, gỗ veneer, sơn hiệu ứng kem/xám), kết hợp rèm voan + cản sáng để điều tiết nắng gắt và giữ khí êm dịu suốt ngày.`,
          en: `Select matte architectural textures (veined stone, natural timber veneer, warm plaster) paired with sheer + blackout curtains to temper glare and preserve calm acoustics.`,
          zh: `选用哑光自然肌理（云纹石、木饰面、温润肌理漆），搭配纱帘与遮光帘柔和调光养气。`,
          ko: `매트한 천연 질감(스톤·우드 베니어·라임워시)과 쉬어·암막 이중 커튼으로 하루 종일 부드러운 빛을 유지하세요.`,
          ja: `マットな天然素材（石材・突板・左官）とレース＋遮光カーテンで、一日中心地よい光環境を整えます。`,
          de: `Matte Naturmaterialien (Stein, Holzfurnier, Kalkputz) und zweilagige Vorhänge regulieren Licht und Atmosphäre optimal.`,
        }, lang),
      },
    ]
  }

  if (purposeKey === 'renovate') {
    return [
      {
        priority: pick({ vi: 'Hạng mục 1 · Mặt bằng & Cửa', en: 'Step 1 · Entry & Facade', zh: '改造 1 · 门厅与立面', ko: '개선 1 · 현관·외관', ja: '改修1・玄関と外観', de: 'Schritt 1 · Eingang & Fassade' }, lang),
        title: needsCure
          ? pick({ vi: 'Tái cấu trúc sảnh đệm & Chỉnh hướng nạp khí', en: 'Rework Entry Foyer & Redirect Airflow', zh: '重构玄关缓冲与导流纳气', ko: '현관 전실 재구성 및 기류 유도', ja: '玄関前室の再構築と気流改善', de: 'Entrée umgestalten & Raumfluss lenken' }, lang)
          : pick({ vi: 'Mở rộng thông thoáng cửa chính & Sân đón sáng', en: 'Open Up Facade Sightlines & Natural Daylight', zh: '拓宽采光门窗与自然通风动线', ko: '전면 개방감 확대 및 자연 채광 확보', ja: '開口部の拡張と自然採光の強化', de: 'Fassade öffnen & Tageslicht maximieren' }, lang),
        detail: needsCure
          ? pick({
              vi: `Khi cải tạo tường ngăn, tạo sảnh đệm sâu 1.2–1.6m kết hợp hệ tủ/vách lam hướng dòng di chuyển về ${bestDir}; nếu có mặt thoáng phụ hãy mở cửa lấy sáng về hướng tốt.`,
              en: `During partition remodeling, build a 1.2–1.6m foyer vestibule guiding circulation toward ${bestDir}, and enlarge secondary glazing along auspicious elevations.`,
              zh: `拆改隔墙时预留 1.2–1.6m 玄关缓冲，引导动线朝向${bestDir}，并在吉方侧加大采光窗。`,
              ko: `가벽 리모델링 시 1.2~1.6m 현관 전실을 확보해 ${bestDir}으로 동선을 유도하고 길방 측 채광창을 키우세요.`,
              ja: `間仕切り改修時に1.2〜1.6mの前室を設け${bestDir}へ動線を導き、吉方位側の採光開口を広げます。`,
              de: `Beim Umbau einen 1,2–1,6 m tiefen Windfang einplanen, der die Bewegung Richtung ${bestDir} führt.`,
            }, lang)
          : pick({
              vi: `Tận dụng ưu thế hướng sẵn có: mở rộng khung cửa kính chạm trần, nâng cao độ thông thủy và loại bỏ vách ngăn vụn giúp sinh khí lưu thông xuyên suốt phòng khách – bếp.`,
              en: `Leverage your strong existing facing: expand full-height glazing, open cramped partitions, and create continuous ventilation through living and dining cores.`,
              zh: `放大原有好朝向优势：扩大通高落地窗、拆除零碎隔墙，打通客餐厅穿堂通风。`,
              ko: `좋은 기존 방향의 강점을 살려 층고 끝까지 개방된 창호와 불필요한 가벽 철거로 거실·주방 통풍을 확보하세요.`,
              ja: `良好な既存方位を活かし、天井高の開口部拡張と不要な間仕切り撤去でLDKの通風を最大化します。`,
              de: `Starke Bestandsausrichtung nutzen: raumhohe Verglasung öffnen und kleinteilige Trennwände entfernen.`,
            }, lang),
      },
      {
        priority: pick({ vi: 'Hạng mục 2 · Trục Bếp & Kỹ thuật', en: 'Step 2 · Kitchen & MEP Core', zh: '改造 2 · 厨卫水电重组', ko: '개선 2 · 주방·설비 재배치', ja: '改修2・キッチンと水回り', de: 'Schritt 2 · Küche & Technik' }, lang),
        title: pick({ vi: 'Cân chỉnh lại Bếp (Tọa hung hướng cát) & Chống ẩm WC', en: 'Re-zone Stove Orientation & Wet-Area Ventilation', zh: '优化灶台坐向与厨卫排风防潮', ko: '주방 화구 방향 재정렬 및 욕실 환기 개선', ja: 'キッチン坐向の最適化と水回り換気', de: 'Kochbereich neu ausrichten & Belüftung' }, lang),
        detail: pick({
          vi: `Tận dụng đợt cải tạo đường ống nước – điện để đặt tọa bếp tại cung ${kitchenBase} quay về ${bestDir}, tách biệt khu ướt WC và tránh trục bếp đâm thẳng cửa vào.`,
          en: `Use MEP rewiring and plumbing upgrades to anchor the stove in ${kitchenBase} facing ${bestDir}, isolate wet WC zones, and shield cooking areas from direct entry sightlines.`,
          zh: `趁水电改造阶段将灶台调至${kitchenBase}朝向${bestDir}，做好卫生间干湿分离与排风。`,
          ko: `설비·배관 공사 단계에서 화구를 ${kitchenBase} 좌향·${bestDir} 정면으로 조정하고 욕실 환기를 강화하세요.`,
          ja: `配管改修の機会にキッチンを${kitchenBase}坐・${bestDir}向きへ整え、水回りの換気を強化します。`,
          de: `Im Zuge der Haustechnik-Sanierung den Kochbereich in ${kitchenBase} Richtung ${bestDir} positionieren und Bäder sauber entlüften.`,
        }, lang),
      },
      {
        priority: pick({ vi: 'Hạng mục 3 · Thông tầng & Phòng ngủ', en: 'Step 3 · Daylight & Master Suite', zh: '改造 3 · 采光天井与主卧', ko: '개선 3 · 채광·안방 개선', ja: '改修3・採光と主寝室', de: 'Schritt 3 · Tageslicht & Schlafzimmer' }, lang),
        title: propertyType === 'apartment'
          ? pick({ vi: 'Cải tạo logia, trần phẳng & xoay đầu giường Master', en: 'Upgrade Loggia Glazing, Ceilings & Master Bedhead', zh: '优化阳台封窗、无主灯吊顶与主卧床位', ko: '발코니 단열·평천장 및 안방 침대 배치', ja: 'バルコニー改修・フラット天井と主寝室配置', de: 'Loggia, Deckenbild & Schlafzimmer optimieren' }, lang)
          : pick({ vi: 'Mở giếng trời lấy khí tươi & Cân lại phòng ngủ Master', en: 'Introduce Daylight Well & Rebalance Master Suite', zh: '增设采光天井引入新风并优化主卧朝向', ko: '중정·천창 채광 도입 및 안방 방향 재구성', ja: '吹き抜け・トップライト導入と主寝室再配置', de: 'Lichthof integrieren & Hauptschlafzimmer ausrichten' }, lang),
        detail: pick({
          vi: `Khắc phục nhà cũ thiếu sáng hoặc bí khí bằng thông tầng / cửa kính rộng, kết hợp xử lý trần phẳng giấu dầm và đặt đầu giường Master về hướng ${bedDir}.`,
          en: `Eliminate dark or stuffy pockets with daylight wells or wider openings, conceal heavy structural beams with clean ceiling lines, and align the master bed toward ${bedDir}.`,
          zh: `通过天井或大面窗改善老房暗闷，利用吊顶柔化横梁，并将主卧床头归位至${bedDir}。`,
          ko: `채광 부족을 개선하고 천장 보를 깔끔히 정리한 뒤 안방 침대 헤드를 ${bedDir} 방향으로 배치하세요.`,
          ja: `採光・通風不足を解消し、梁をフラット天井で整えて主寝室ベッドを${bedDir}向きへ配置します。`,
          de: `Dunkle Zonen durch Lichtöffnungen aufwerten, Deckenunterzüge beruhigen und das Hauptbett Richtung ${bedDir} stellen.`,
        }, lang),
      },
    ]
  }

  // Default: 'build' (New Build / Home Purchase)
  return [
    {
      priority: pick({ vi: 'Bước 1 · Chọn hướng & Mặt tiền', en: 'Step 1 · Orientation & Facade', zh: '步骤 1 · 定向与立面', ko: '단계 1 · 배치·파사드', ja: '段階1・配置とファサード', de: 'Schritt 1 · Ausrichtung' }, lang),
      title: pick({ vi: `Ưu tiên mở cửa chính / mặt tiền đón khí hướng ${bestDir}`, en: `Anchor Main Facade & Airflow Toward ${bestDir}`, zh: `大门与主立面优先朝向${bestDir}纳吉`, ko: `주출입구 및 전면 파사드 ${bestDir} 우선 배치`, ja: `玄関・メインファサードを${bestDir}向きに計画`, de: `Hauptfassade bevorzugt Richtung ${bestDir} planen` }, lang),
      detail: pick({
        vi: `Ngay từ bước lên ý tưởng mặt bằng, căn trục giao thông chính và khoảng lùi sân vườn theo hướng vượng khí, kết hợp lam chắn nắng Tây nếu cần.`,
        en: `From schematic concept stage, align main circulation and garden setbacks with auspicious wind & daylight angles, adding architectural louvers where sun control is needed.`,
        zh: `概念方案阶段即确立主轴与庭院退界，兼顾自然采光、遮阳格栅与旺宅气脉。`,
        ko: `기본 설계 단계부터 주 동선과 정원 여백을 길방 기류에 맞추고 필요시 건축 루버로 일사를 조절하세요.`,
        ja: `基本設計の段階から主軸と庭の余白を吉方位の風・光に合わせ、必要に応じてルーバーで日射を調整します。`,
        de: `Bereits im Vorentwurf Hauptachse, Gartenrücksprünge und Sonnenschutz auf die optimale Ausrichtung abstimmen.`,
      }, lang),
    },
    {
      priority: pick({ vi: 'Bước 2 · Khóa trục Bếp & Phòng ngủ', en: 'Step 2 · Lock Kitchen & Suites', zh: '步骤 2 · 锁定厨卧核心', ko: '단계 2 · 주방·침실 조닝', ja: '段階2・キッチンと寝室計画', de: 'Schritt 2 · Küche & Schlafräume' }, lang),
      title: pick({ vi: `Tọa bếp ${kitchenBase} quay ${bestDir} · Master hướng ${bedDir}`, en: `Kitchen ${kitchenBase} → ${bestDir} · Master ${bedDir}`, zh: `灶坐${kitchenBase}向${bestDir} · 主卧${bedDir}`, ko: `주방 ${kitchenBase}→${bestDir} · 안방 ${bedDir}`, ja: `キッチン${kitchenBase}→${bestDir}・主寝室${bedDir}`, de: `Küche ${kitchenBase} → ${bestDir} · Schlafen ${bedDir}` }, lang),
      detail: pick({
        vi: `Sắp đặt khối kỹ thuật (WC, thang, kho) về các cung xấu để nhường toàn bộ phần không gian sống sáng đẹp nhất cho phòng khách, bếp ăn và phòng ngủ chính.`,
        en: `Cluster service cores (WC, stairs, storage) into unfavorable sectors so living rooms, dining, and master suites occupy your brightest auspicious zones.`,
        zh: `将卫生间、楼梯与储藏间归入次位，把采光最佳的吉方留给客厅、餐厅与主卧。`,
        ko: `욕실·계단·수납 등 서비스 코어는 흉방에 배치하고 가장 밝은 길방에 거실·안방을 계획하세요.`,
        ja: `水回り・階段・収納を控え方位に集約し、最も心地よい吉方位へリビングと主寝室を配置します。`,
        de: `Technik, Bäder und Treppe in Nebenzonen bündeln, damit Wohn- und Schlafräume die besten Sektoren erhalten.`,
      }, lang),
    },
    {
      priority: pick({ vi: 'Bước 3 · Đồng bộ vật liệu bản mệnh', en: 'Step 3 · Material Synchronization', zh: '步骤 3 · 材质统一', ko: '단계 3 · 자재 통합 설계', ja: '段階3・素材の統一設計', de: 'Schritt 3 · Materialkonzept' }, lang),
      title: pick({ vi: `Kiến trúc & Nội thất xuyên suốt hành ${bridgeName || elName}`, en: `Unified Architecture & Interior (${bridgeName || elName})`, zh: `建筑与室内一体化（${bridgeName || elName}行基调）`, ko: `건축·인테리어 일관된 ${bridgeName || elName} 톤`, ja: `建築・内装の一貫コーディネート（${bridgeName || elName}）`, de: `Durchgängiges Konzept (${bridgeName || elName})` }, lang),
      detail: pick({
        vi: `Triển khai đồng bộ hồ sơ kiến trúc – nội thất ngay từ đầu giúp bảng màu đá, gỗ, ánh sáng khớp 100% thực tế thi công và không phát sinh sửa đập.`,
        en: `Integrating architecture and bespoke interiors from day one guarantees stone, timber, and lighting harmony on site with zero costly rework.`,
        zh: `建筑与室内同步设计，确保石材、木材与灯光 100% 还原落地，杜绝返工拆改。`,
        ko: `건축과 인테리어를 처음부터 통합 설계해 석재·우드·조명이 현장 시공까지 완벽히 일치하도록 완성합니다.`,
        ja: `建築と内装を当初から一体設計することで、石・木・光の調和を施工までブレなく実現します。`,
        de: `Architektur und Innenausbau von Anfang an gemeinsam planen — für perfekte Materialharmonie ohne spätere Änderungen.`,
      }, lang),
    },
  ]
}
