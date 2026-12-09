/**
 * PH_47 DESIGN — Architectural Feng Shui (Bát Trạch Minh Cảnh & Ngũ Hành Nạp Âm) Engine
 * Supports Solo (1 homeowner) & Couple (2 partners) analysis with 6-language localization:
 *   vi, en, zh, ko, ja, de
 * Pure JS — zero external dependencies, 0ms runtime calculation.
 */

const CAN_LIST = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ']
const CHI_LIST = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi']

const CAN_INTL = {
  vi: CAN_LIST,
  en: ['Geng', 'Xin', 'Ren', 'Gui', 'Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji'],
  zh: ['庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁', '戊', '己'],
  ko: ['경', '신', '임', '계', '갑', '을', '병', '정', '무', '기'],
  ja: ['庚', '辛', '壬', '癸', '甲', '乙', '丙', '丁', '戊', '己'],
  de: ['Geng', 'Xin', 'Ren', 'Gui', 'Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji'],
}

const CHI_INTL = {
  vi: CHI_LIST,
  en: ['Monkey', 'Rooster', 'Dog', 'Pig', 'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat'],
  zh: ['申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未'],
  ko: ['신', '유', '술', '해', '자', '축', '인', '묘', '진', '사', '오', '미'],
  ja: ['申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未'],
  de: ['Affe', 'Hahn', 'Hund', 'Schwein', 'Ratte', 'Büffel', 'Tiger', 'Hase', 'Drache', 'Schlange', 'Pferd', 'Ziege'],
}

// 30 Nạp Âm pairs covering the 60-year Sexagenary Cycle (starting from Giáp Tý = index 0)
const NAP_AM_PAIRS = [
  { el: 'kim', vi: 'Hải Trung Kim', en: 'Gold in the Sea', zh: '海中金', ko: '해중금', ja: '海中金', de: 'Meeresgold (Metall)' },
  { el: 'hoa', vi: 'Lư Trung Hỏa', en: 'Fire in the Furnace', zh: '炉中火', ko: '노중화', ja: '炉中火', de: 'Ofenfeuer (Feuer)' },
  { el: 'moc', vi: 'Đại Lâm Mộc', en: 'Great Forest Wood', zh: '大林木', ko: '대림목', ja: '大林木', de: 'Urwaldholz (Holz)' },
  { el: 'tho', vi: 'Lộ Bàng Thổ', en: 'Roadside Earth', zh: '路旁土', ko: '노방토', ja: '路傍土', de: 'Wegrand-Erde (Erde)' },
  { el: 'kim', vi: 'Kiếm Phong Kim', en: 'Sword-Edge Metal', zh: '剑锋金', ko: '검봉금', ja: '剣鋒金', de: 'Schwertmetall (Metall)' },
  { el: 'hoa', vi: 'Sơn Đầu Hỏa', en: 'Mountain-Peak Fire', zh: '山头火', ko: '산두화', ja: '山頭火', de: 'Gipfelfeuer (Feuer)' },
  { el: 'thuy', vi: 'Giản Hạ Thủy', en: 'Ravine Stream Water', zh: '涧下水', ko: '간하수', ja: '澗下水', de: 'Quellwasser (Wasser)' },
  { el: 'tho', vi: 'Thành Đầu Thổ', en: 'City-Wall Earth', zh: '城头土', ko: '성두토', ja: '城頭土', de: 'Wall-Erde (Erde)' },
  { el: 'kim', vi: 'Bạch Lạp Kim', en: 'White-Wax Metal', zh: '白蜡金', ko: '백랍금', ja: '白蠟金', de: 'Weißmetall (Metall)' },
  { el: 'moc', vi: 'Dương Liễu Mộc', en: 'Willow Wood', zh: '杨柳木', ko: '양류목', ja: '楊柳木', de: 'Weidenholz (Holz)' },
  { el: 'thuy', vi: 'Tuyền Trung Thủy', en: 'Spring-Well Water', zh: '泉中水', ko: '천중수', ja: '泉中水', de: 'Brunnenwasser (Wasser)' },
  { el: 'tho', vi: 'Ốc Thượng Thổ', en: 'Rooftop Earth', zh: '屋上土', ko: '옥상토', ja: '屋上土', de: 'Dach-Erde (Erde)' },
  { el: 'hoa', vi: 'Tích Lịch Hỏa', en: 'Thunderbolt Fire', zh: '霹雳火', ko: '벽력화', ja: '霹靂火', de: 'Blitzfeuer (Feuer)' },
  { el: 'moc', vi: 'Tùng Bách Mộc', en: 'Pine & Cypress Wood', zh: '松柏木', ko: '송백목', ja: '松柏木', de: 'Zypressenholz (Holz)' },
  { el: 'thuy', vi: 'Trường Lưu Thủy', en: 'Long River Water', zh: '长流水', ko: '장류수', ja: '長流水', de: 'Flusswasser (Wasser)' },
  { el: 'kim', vi: 'Sa Trung Kim', en: 'Gold in the Sand', zh: '沙中金', ko: '사중금', ja: '砂中金', de: 'Sandgold (Metall)' },
  { el: 'hoa', vi: 'Sơn Hạ Hỏa', en: 'Foothill Fire', zh: '山下火', ko: '산하화', ja: '山下火', de: 'Talfeuer (Feuer)' },
  { el: 'moc', vi: 'Bình Địa Mộc', en: 'Plains Wood', zh: '平地木', ko: '평지목', ja: '平地木', de: 'Ebenenholz (Holz)' },
  { el: 'tho', vi: 'Bích Thượng Thổ', en: 'Wall-Plaster Earth', zh: '壁上土', ko: '벽상토', ja: '壁上土', de: 'Mauer-Erde (Erde)' },
  { el: 'kim', vi: 'Kim Bạch Kim', en: 'Gold-Foil Metal', zh: '金箔金', ko: '금박금', ja: '金箔金', de: 'Blattgold (Metall)' },
  { el: 'hoa', vi: 'Phúc Đăng Hỏa', en: 'Lamp-Flame Fire', zh: '覆灯火', ko: '복등화', ja: '覆灯火', de: 'Lampenfeuer (Feuer)' },
  { el: 'thuy', vi: 'Thiên Hà Thủy', en: 'Milky-Way Water', zh: '天河水', ko: '천하수', ja: '天河水', de: 'Himmelswasser (Wasser)' },
  { el: 'tho', vi: 'Đại Trạch Thổ', en: 'Great Marsh Earth', zh: '大驿土', ko: '대역토', ja: '大駅土', de: 'Marsch-Erde (Erde)' },
  { el: 'kim', vi: 'Thoa Xuyến Kim', en: 'Hairpin Gold', zh: '钗钏金', ko: '차천금', ja: '釵釧金', de: 'Schmuckmetall (Metall)' },
  { el: 'moc', vi: 'Tang Đố Mộc', en: 'Mulberry Wood', zh: '桑柘木', ko: '상자목', ja: '桑柘木', de: 'Maulbeerholz (Holz)' },
  { el: 'thuy', vi: 'Đại Khê Thủy', en: 'Great Stream Water', zh: '大溪水', ko: '대계수', ja: '大渓水', de: 'Bergbachwasser (Wasser)' },
  { el: 'tho', vi: 'Sa Trung Thổ', en: 'Sand-Mixed Earth', zh: '沙中土', ko: '사중토', ja: '砂中土', de: 'Sanderde (Erde)' },
  { el: 'hoa', vi: 'Thiên Thượng Hỏa', en: 'Celestial Fire', zh: '天上火', ko: '천상화', ja: '天上火', de: 'Sonnenfeuer (Feuer)' },
  { el: 'moc', vi: 'Thạch Lựu Mộc', en: 'Pomegranate Wood', zh: '石榴木', ko: '석류목', ja: '石榴木', de: 'Granatapfelholz (Holz)' },
  { el: 'thuy', vi: 'Đại Hải Thủy', en: 'Great Ocean Water', zh: '大海水', ko: '대해수', ja: '大海水', de: 'Ozeanwasser (Wasser)' },
]

export const ELEMENTS = {
  kim: {
    key: 'kim',
    label: { vi: 'Kim', en: 'Metal', zh: '金', ko: '금 (Metal)', ja: '金', de: 'Metall' },
    generates: 'thuy',
    generatedBy: 'tho',
    overcomes: 'moc',
    overcomeBy: 'hoa',
    swatches: [
      { hex: '#F4F0E8', name: { vi: 'Kem Đá Limestone', en: 'Limestone Cream', zh: '石灰岩米白', ko: '라임스톤 크림', ja: 'ライムストーンクリーム', de: 'Kalkstein-Creme' } },
      { hex: '#D8D2C8', name: { vi: 'Xám Bạch Kim', en: 'Platinum Greige', zh: '铂金灰米', ko: '플래티넘 그레이지', ja: 'プラチナグレージュ', de: 'Platin-Greige' } },
      { hex: '#C9A46E', name: { vi: 'Đồng Champagne', en: 'Brushed Champagne Brass', zh: '香槟拉丝铜', ko: '브러시드 샴페인 브라스', ja: 'シャンパンブラス', de: 'Champagner-Messing' } },
      { hex: '#9A846B', name: { vi: 'Nâu Đà Travertine', en: 'Warm Travertine Taupe', zh: '暖洞石棕', ko: '웜 트래버틴 토프', ja: 'トラバーチントープ', de: 'Travertin-Taupe' } },
    ],
    avoidColors: {
      vi: 'Đỏ rực, hồng gắt, cam cháy quá nhiều (Hỏa khắc Kim)',
      en: 'Excessive bright red, harsh magenta, or fiery orange (Fire melts Metal)',
      zh: '避免大面积刺眼正红、亮橙（火克金）',
      ko: '과도한 원색 레드·비비드 오렌지 절제 (화극금)',
      ja: '過度な原色の赤・強いオレンジは控えめに（火克金）',
      de: 'Zu viel grelles Rot oder knalliges Orange vermeiden (Feuer schmilzt Metall)',
    },
    materials: {
      vi: 'Đá marble trắng vân mây, inox/đồng xước champagne, kính cường lực, sơn hiệu ứng vữa kem – xám bạc, da bò màu ghi.',
      en: 'White veined marble, brushed champagne brass/steel, architectural glass, limestone plaster, warm silver-greige leather.',
      zh: '云纹白大理石、香槟拉丝金属、建筑玻璃、石灰岩肌理漆、暖灰皮革。',
      ko: '화이트 마블, 브러시드 샴페인 메탈, 건축용 유리, 라임스톤 미장, 그레이지 천연가죽.',
      ja: 'ホワイトマーブル、シャンパンブラス、建築ガラス、ライムストーン左官、グレージュレザー。',
      de: 'Weißer Marmor, gebürstetes Champagner-Messing, Architekturglas, Kalkputz, Greige-Leder.',
    },
  },
  moc: {
    key: 'moc',
    label: { vi: 'Mộc', en: 'Wood', zh: '木', ko: '목 (Wood)', ja: '木', de: 'Holz' },
    generates: 'hoa',
    generatedBy: 'thuy',
    overcomes: 'tho',
    overcomeBy: 'kim',
    swatches: [
      { hex: '#3B5949', name: { vi: 'Xanh Rêu Kiến trúc', en: 'Architectural Sage', zh: '建筑苔藓绿', ko: '아키텍처럴 세이지', ja: 'アーキテクチュラルセージ', de: 'Architektur-Salbei' } },
      { hex: '#6E5039', name: { vi: 'Gỗ Óc Chó Tự nhiên', en: 'Natural Walnut', zh: '天然胡桃木', ko: '내추럴 월넛', ja: 'ナチュラルウォールナット', de: 'Natur-Nussbaum' } },
      { hex: '#1B3147', name: { vi: 'Xanh Navy Thủy sinh', en: 'Deep Water Navy', zh: '深海蓝（水生木）', ko: '딥 워터 네이비', ja: 'ディープネイビー', de: 'Tiefwasser-Navy' } },
      { hex: '#E9E2D4', name: { vi: 'Kem Lanh Tự nhiên', en: 'Natural Linen Cream', zh: '天然亚麻米白', ko: '내추럴 리넨 크림', ja: 'ナチュラルリネン', de: 'Naturleinen-Creme' } },
    ],
    avoidColors: {
      vi: 'Trắng sáng lạnh kèm kim loại bóng gương quá nhiều (Kim khắc Mộc)',
      en: 'Overly cold sterile white with excessive mirror-chrome metal (Metal cuts Wood)',
      zh: '避免过多冰冷纯白配高光金属（金克木）',
      ko: '차가운 순백과 과도한 광택 메탈 조합 절제 (금극목)',
      ja: '冷たい純白と光沢金属の多用は控えめに（金克木）',
      de: 'Zu viel kaltes Weiß mit spiegelndem Metall vermeiden (Metall schneidet Holz)',
    },
    materials: {
      vi: 'Gỗ sồi / gỗ óc chó veneer tự nhiên, vải linen, mây đan tinh tế, đá xanh rêu, cây xanh giếng trời và hồ nước cảnh quan.',
      en: 'Natural oak & walnut timber, raw linen textiles, refined rattan, forest-green stone, courtyard greenery & water features.',
      zh: '天然橡木与胡桃木饰面、亚麻织物、精致藤编、墨绿石材、中庭绿植与水景。',
      ko: '천연 오크·월넛 우드, 리넨 패브릭, 라탄 디테일, 딥그린 스톤, 실내 조경 및 수공간.',
      ja: '天然オーク・ウォールナット材、リネン、ラタン、深緑の石材、中庭の植栽と水盤。',
      de: 'Natur-Eiche & Nussbaum, Leinenstoffe, edles Rattan, Naturstein in Moosgrün, Innenhof-Grün.',
    },
  },
  thuy: {
    key: 'thuy',
    label: { vi: 'Thủy', en: 'Water', zh: '水', ko: '수 (Water)', ja: '水', de: 'Wasser' },
    generates: 'moc',
    generatedBy: 'kim',
    overcomes: 'hoa',
    overcomeBy: 'tho',
    swatches: [
      { hex: '#142030', name: { vi: 'Navy Kiến trúc PH_47', en: 'Midnight Architectural Navy', zh: '午夜建筑深蓝', ko: '미드나잇 네이비', ja: 'ミッドナイトネイビー', de: 'Mitternachts-Navy' } },
      { hex: '#2D4F6C', name: { vi: 'Xanh Lam Slate', en: 'Slate Ocean Blue', zh: '岩板海蓝', ko: '슬레이트 블루', ja: 'スレートブルー', de: 'Schieferblau' } },
      { hex: '#E4E0D8', name: { vi: 'Trắng Ánh Bạc (Kim sinh)', en: 'Silver Mist (Metal feeds)', zh: '银雾白（金生水）', ko: '실버 미스트', ja: 'シルバーミスト', de: 'Silbernebel' } },
      { hex: '#4A515A', name: { vi: 'Xám Than Đương đại', en: 'Contemporary Charcoal', zh: '现代炭灰', ko: '컨템포러리 차콜', ja: 'チャコールグレー', de: 'Modernes Anthrazit' } },
    ],
    avoidColors: {
      vi: 'Vàng đậm, nâu đất quá nặng nề khắp nhà (Thổ khắc Thủy)',
      en: 'Heavy dark earthy ochre or saturated yellow dominating every room (Earth blocks Water)',
      zh: '避免大面积沉重土黄、深棕压迫空间（土克水）',
      ko: '지나치게 무거운 황토색·진한 갈색 도배 절제 (토극수)',
      ja: '重すぎる黄土色・濃い茶色の多用は控えめに（土克水）',
      de: 'Zu viel schweres Ocker oder sattes Erdbraun vermeiden (Erde staut Wasser)',
    },
    materials: {
      vi: 'Kính sọc/kính mờ, đá marble vân mây xanh ghi, inox xước bạc, đường cong kiến trúc mềm mại, ánh sáng hắt gián tiếp.',
      en: 'Fluted & frosted glass, blue-grey veined marble, brushed silver steel, fluid curved joinery, indirect cove lighting.',
      zh: '长虹玻璃、灰蓝云纹石材、拉丝银色金属、柔和弧形木作、间接灯带照明。',
      ko: '플루티드 글래스, 블루그레이 마블, 브러시드 실버, 곡선형 목공, 간접 조명.',
      ja: 'リブガラス、ブルーグレーの大理石、ヘアラインシルバー、曲線造作、間接照明。',
      de: 'Riffelglas, blaugrauer Marmor, gebürsteter Edelstahl, weiche Rundungen, indirektes Licht.',
    },
  },
  hoa: {
    key: 'hoa',
    label: { vi: 'Hỏa', en: 'Fire', zh: '火', ko: '화 (Fire)', ja: '火', de: 'Feuer' },
    generates: 'tho',
    generatedBy: 'moc',
    overcomes: 'kim',
    overcomeBy: 'thuy',
    swatches: [
      { hex: '#9B4A38', name: { vi: 'Đất Nung Terracotta', en: 'Warm Terracotta', zh: '暖赤陶红', ko: '웜 테라코타', ja: 'ウォームテラコッタ', de: 'Warmes Terrakotta' } },
      { hex: '#B88E5C', name: { vi: 'Đồng Ấm Champagne', en: 'Warm Bronze Glow', zh: '暖古铜金', ko: '웜 브론즈', ja: 'ウォームブロンズ', de: 'Warme Bronze' } },
      { hex: '#4B6352', name: { vi: 'Xanh Olive (Mộc sinh)', en: 'Olive Sage (Wood feeds)', zh: '橄榄绿（木生火）', ko: '올리브 세이지', ja: 'オリーブセージ', de: 'Olivgrün (Holz nährt)' } },
      { hex: '#F3ECE1', name: { vi: 'Kem Ấm Ánh Nắng', en: 'Sunlit Warm Cream', zh: '暖阳米白', ko: '선릿 웜 크림', ja: 'ウォームクリーム', de: 'Sonniges Creme' } },
    ],
    avoidColors: {
      vi: 'Đen tuyền hoặc xanh dương đậm quá lạnh chiếm diện tích lớn (Thủy khắc Hỏa)',
      en: 'Large cold expanses of pitch black or icy dark blue (Water extinguishes Fire)',
      zh: '避免大面积冰冷纯黑或深海蓝（水克火）',
      ko: '차가운 올블랙·딥블루의 과도한 비중 절제 (수극화)',
      ja: '冷たい漆黒や深い青の過度な面積は控えめに（水克火）',
      de: 'Große kalte Flächen in Tiefschwarz oder Eisblau vermeiden (Wasser löscht Feuer)',
    },
    materials: {
      vi: 'Gỗ ấm tông đỏ nâu / sồi hun khói, gạch đất nung thủ công, vải nhung/bouclé kem ấm, đồng đỏ, hệ đèn nhiệt màu 3000K.',
      en: 'Warm smoked oak & cherry timber, artisanal terracotta, warm cream bouclé, brushed copper/bronze, 3000K warm lighting.',
      zh: '暖调烟熏橡木、手工陶砖、暖米色羊羔绒、拉丝古铜、3000K 暖色灯光。',
      ko: '웜 스모크드 오크, 수제 테라코타, 웜 크림 부클레, 브론즈 조명, 3000K 온백색 빛.',
      ja: 'スモークオーク材、手焼きテラコッタ、暖色ブークレ、ブロンズ金物、3000K暖色照明。',
      de: 'Geräucherte Eiche, Terrakotta, warmes Bouclé, gebürstete Bronze, 3000K-Licht.',
    },
  },
  tho: {
    key: 'tho',
    label: { vi: 'Thổ', en: 'Earth', zh: '土', ko: '토 (Earth)', ja: '土', de: 'Erde' },
    generates: 'kim',
    generatedBy: 'hoa',
    overcomes: 'thuy',
    overcomeBy: 'moc',
    swatches: [
      { hex: '#EAE4DA', name: { vi: 'Kem Đá Travertine', en: 'Travertine Cream', zh: '洞石暖米', ko: '트래버틴 크림', ja: 'トラバーチンクリーム', de: 'Travertin-Creme' } },
      { hex: '#B88E5C', name: { vi: 'Nâu Đà Ấm PH_47', en: 'Signature Warm Taupe', zh: '招牌暖驼棕', ko: '시그니처 웜 토프', ja: 'シグネチャートープ', de: 'Warmes Taupe' } },
      { hex: '#8A735E', name: { vi: 'Đá Sa Thạch Xám Nâu', en: 'Sandstone Greige', zh: '砂岩灰棕', ko: '샌드스톤 그레이지', ja: 'サンドストーングレージュ', de: 'Sandstein-Greige' } },
      { hex: '#A45A47', name: { vi: 'Đất Nung (Hỏa sinh)', en: 'Sienna Clay (Fire feeds)', zh: '赭红陶土（火生土）', ko: '시에나 클레이', ja: 'シエナクレイ', de: 'Sienna-Ton (Feuer nährt)' } },
    ],
    avoidColors: {
      vi: 'Xanh lá đậm dày đặc lấn át không gian chính (Mộc khắc Thổ)',
      en: 'Overly dominant deep forest green overpowering main walls (Wood depletes Earth)',
      zh: '避免主墙面大面积深绿压制（木克土）',
      ko: '주요 공간에 짙은 녹색 과다 배색 절제 (목극토)',
      ja: 'メイン壁面への濃い緑の多用は控えめに（木克土）',
      de: 'Übermächtiges Dunkelgrün auf Hauptflächen vermeiden (Holz schwächt Erde)',
    },
    materials: {
      vi: 'Đá travertine nguyên khối, sơn hiệu ứng đất sét/limewash, gốm thô nghệ thuật, gỗ màu đà ấm, da lộn tông cát — chuẩn ngôn ngữ PH_47 DESIGN.',
      en: 'Natural travertine stone, limewash & clay plaster, sculptural ceramics, warm taupe wood, sand suede — signature PH_47 palette.',
      zh: '天然洞石、莱姆石肌理涂料、艺术陶艺、暖驼色木材、沙色绒面革。',
      ko: '천연 트래버틴 스톤, 라임워시 미장, 세라믹 오브제, 웜 토프 우드, 샌드 스웨이드.',
      ja: '天然トラバーチン石、ライムウォッシュ塗装、陶器オブジェ、トープ木部、サンドスエード。',
      de: 'Natur-Travertin, Kalkputz, Keramik, warmes Taupe-Holz, Sand-Wildleder.',
    },
  },
}

// 8 Compass Directions clockwise from North (0 deg)
export const DIRECTIONS = [
  { key: 'N', angle: 0, label: { vi: 'Bắc', en: 'North', zh: '正北', ko: '북쪽', ja: '北', de: 'Norden' }, short: { vi: 'B', en: 'N', zh: '北', ko: '북', ja: '北', de: 'N' } },
  { key: 'NE', angle: 45, label: { vi: 'Đông Bắc', en: 'Northeast', zh: '东北', ko: '북동쪽', ja: '北東', de: 'Nordost' }, short: { vi: 'ĐB', en: 'NE', zh: '东北', ko: '북동', ja: '北東', de: 'NO' } },
  { key: 'E', angle: 90, label: { vi: 'Đông', en: 'East', zh: '正东', ko: '동쪽', ja: '東', de: 'Osten' }, short: { vi: 'Đ', en: 'E', zh: '东', ko: '동', ja: '東', de: 'O' } },
  { key: 'SE', angle: 135, label: { vi: 'Đông Nam', en: 'Southeast', zh: '东南', ko: '남동쪽', ja: '南東', de: 'Südost' }, short: { vi: 'ĐN', en: 'SE', zh: '东南', ko: '남동', ja: '南東', de: 'SO' } },
  { key: 'S', angle: 180, label: { vi: 'Nam', en: 'South', zh: '正南', ko: '남쪽', ja: '南', de: 'Süden' }, short: { vi: 'N', en: 'S', zh: '南', ko: '남', ja: '南', de: 'S' } },
  { key: 'SW', angle: 225, label: { vi: 'Tây Nam', en: 'Southwest', zh: '西南', ko: '남서쪽', ja: '南西', de: 'Südwest' }, short: { vi: 'TN', en: 'SW', zh: '西南', ko: '남서', ja: '南西', de: 'SW' } },
  { key: 'W', angle: 270, label: { vi: 'Tây', en: 'West', zh: '正西', ko: '서쪽', ja: '西', de: 'Westen' }, short: { vi: 'T', en: 'W', zh: '西', ko: '서', ja: '西', de: 'W' } },
  { key: 'NW', angle: 315, label: { vi: 'Tây Bắc', en: 'Northwest', zh: '西北', ko: '북서쪽', ja: '北西', de: 'Nordwest' }, short: { vi: 'TB', en: 'NW', zh: '西北', ko: '북서', ja: '北西', de: 'NW' } },
]

export const STAR_META = {
  sinhKhi: {
    key: 'sinhKhi',
    good: true,
    rank: 4,
    label: { vi: 'Sinh Khí', en: 'Sheng Qi (Prosperity)', zh: '生气 (大吉)', ko: '생기 (대길)', ja: '生気 (大吉)', de: 'Sheng Qi (Wohlstand)' },
    short: { vi: 'Sinh Khí', en: 'Prosperity', zh: '生气', ko: '생기', ja: '生気', de: 'Wohlstand' },
    desc: {
      vi: 'Cung tốt nhất — thu hút tài lộc, thăng tiến sự nghiệp, vượng khí cho cửa chính & phòng khách.',
      en: 'Top auspicious sector — attracts prosperity, career growth, ideal for main entrance & living room.',
      zh: '第一吉位 — 旺财运与事业晋升，最宜作大门与客厅朝向。',
      ko: '최상 길방 — 재물운과 커리어 성장을 이끌며 현관·거실에 가장 좋습니다.',
      ja: '最良の吉方位 — 財運と仕事運を高め、玄関・リビングに最適です。',
      de: 'Beste Richtung — fördert Wohlstand & Erfolg, ideal für Haupteingang & Wohnzimmer.',
    },
  },
  thienY: {
    key: 'thienY',
    good: true,
    rank: 3,
    label: { vi: 'Thiên Y', en: 'Tian Yi (Health)', zh: '天医 (上吉)', ko: '천의 (상길)', ja: '天医 (上吉)', de: 'Tian Yi (Gesundheit)' },
    short: { vi: 'Thiên Y', en: 'Health', zh: '天医', ko: '천의', ja: '天医', de: 'Gesundheit' },
    desc: {
      vi: 'Cung sức khỏe & quý nhân — lý tưởng cho phòng ngủ chính, không gian nghỉ dưỡng và hướng cửa.',
      en: 'Health & benefactor sector — ideal for master bedroom, restorative rest & positive support.',
      zh: '健康与贵人位 — 最宜主卧与休憩空间，助身心安康。',
      ko: '건강·귀인 방위 — 안방과 휴식 공간, 침대 방향에 탁월합니다.',
      ja: '健康と良縁の方位 — 主寝室やリラクゼーション空間に最適です。',
      de: 'Gesundheits- & Schutzrichtung — ideal für Hauptschlafzimmer & Erholung.',
    },
  },
  dienNien: {
    key: 'dienNien',
    good: true,
    rank: 2,
    label: { vi: 'Diên Niên', en: 'Yan Nian (Harmony)', zh: '延年 (中吉)', ko: '연년 (중길)', ja: '延年 (中吉)', de: 'Yan Nian (Harmonie)' },
    short: { vi: 'Diên Niên', en: 'Harmony', zh: '延年', ko: '연년', ja: '延年', de: 'Harmonie' },
    desc: {
      vi: 'Cung hòa thuận & gắn kết — giữ gìn tình cảm vợ chồng, gia đạo êm ấm, quan hệ đối tác bền vững.',
      en: 'Relationship & harmony sector — strengthens couple bond, family warmth & long-term partnerships.',
      zh: '和合长久位 — 增进夫妻感情与家庭和睦，人际关系稳固。',
      ko: '화합·인연 방위 — 부부 금실과 가족 화목, 안정적인 인간관계를 돕습니다.',
      ja: '調和と絆の方位 — 夫婦仲や家族の円満、長期的な信頼関係を育みます。',
      de: 'Harmonie- & Beziehungsrichtung — stärkt Partnerschaft & Familienfrieden.',
    },
  },
  phucVi: {
    key: 'phucVi',
    good: true,
    rank: 1,
    label: { vi: 'Phục Vị', en: 'Fu Wei (Clarity)', zh: '伏位 (小吉)', ko: '복위 (소길)', ja: '伏位 (小吉)', de: 'Fu Wei (Klarheit)' },
    short: { vi: 'Phục Vị', en: 'Clarity', zh: '伏位', ko: '복위', ja: '伏位', de: 'Klarheit' },
    desc: {
      vi: 'Cung tĩnh tại & tập trung — rất hợp đặt bàn làm việc, phòng đọc sách hoặc không gian thiền.',
      en: 'Stability & mental clarity sector — excellent for study room, executive desk & calm focus.',
      zh: '安定专注位 — 最宜书房、办公桌与静谧思考空间。',
      ko: '안정·집중 방위 — 서재, 홈오피스 책상 및 명상 공간에 좋습니다.',
      ja: '安定と集中の方位 — 書斎やワークデスク、静かな空間に適しています。',
      de: 'Ruhe- & Fokusrichtung — hervorragend für Arbeitszimmer & Bibliothek.',
    },
  },
  hoaHai: {
    key: 'hoaHai',
    good: false,
    rank: -1,
    label: { vi: 'Họa Hại', en: 'Huo Hai (Minor Friction)', zh: '祸害 (小凶)', ko: '화해 (소흉)', ja: '禍害 (小凶)', de: 'Huo Hai (Reibung)' },
    short: { vi: 'Họa Hại', en: 'Friction', zh: '祸害', ko: '화해', ja: '禍害', de: 'Reibung' },
    desc: {
      vi: 'Cung xấu nhẹ — dễ phát sinh chuyện vặt, nên dùng làm kho, nhà vệ sinh hoặc đặt tọa bếp.',
      en: 'Minor unfavorable sector — better assigned to storage, utility room, or stove placement (facing good).',
      zh: '轻微不利位 — 宜规划为储藏室、卫生间或灶台坐位（坐凶朝吉）。',
      ko: '가벼운 흉방 — 수납공간·욕실 또는 주방 조리대 배치로 활용하기 좋습니다.',
      ja: '軽微な凶方位 — 収納・水回り、または「坐凶向吉」のキッチン配置に適します。',
      de: 'Leicht ungünstig — besser für Stauraum, Nebenräume oder Technik nutzen.',
    },
  },
  lucSat: {
    key: 'lucSat',
    good: false,
    rank: -2,
    label: { vi: 'Lục Sát', en: 'Liu Sha (Disruption)', zh: '六煞 (次凶)', ko: '육살 (차흉)', ja: '六殺 (次凶)', de: 'Liu Sha (Unruhe)' },
    short: { vi: 'Lục Sát', en: 'Disruption', zh: '六煞', ko: '육살', ja: '六殺', de: 'Unruhe' },
    desc: {
      vi: 'Cung dễ xáo trộn cảm xúc — hạn chế mở cửa chính/đầu giường, phù hợp bố trí khu kỹ thuật & WC.',
      en: 'Emotional disruption sector — avoid main door or bedhead; ideal for WC, laundry & service zones.',
      zh: '易生口舌波折位 — 不宜主门与床头，适合卫生间及功能区。',
      ko: '갈등 유발 방위 — 현관·침실은 피하고 욕실·다용도실 배치에 적합합니다.',
      ja: '不和を招きやすい方位 — 玄関・寝室は避け、水回りや設備室に配置します。',
      de: 'Unruhige Richtung — Eingang & Bett vermeiden, ideal für Bad & Hauswirtschaft.',
    },
  },
  nguQuy: {
    key: 'nguQuy',
    good: false,
    rank: -3,
    label: { vi: 'Ngũ Quỷ', en: 'Wu Gui (Turbulence)', zh: '五鬼 (大凶)', ko: '오귀 (대흉)', ja: '五鬼 (大凶)', de: 'Wu Gui (Turbulenz)' },
    short: { vi: 'Ngũ Quỷ', en: 'Turbulence', zh: '五鬼', ko: '오귀', ja: '五鬼', de: 'Turbulenz' },
    desc: {
      vi: 'Cung hao tài & bất an — rất tốt khi đặt tọa bếp (lửa áp hung) quay miệng về hướng Sinh Khí / Thiên Y.',
      en: 'Turbulence sector — avoid entrances, yet ideal for stove base ("suppressing bad with fire") facing good.',
      zh: '易耗财动荡位 — 忌开正门，最宜灶台坐压并朝向吉方以化煞。',
      ko: '손재·불안 방위 — 주출입구는 피하되 주방 화구 좌향(좌흉향길)으로 제압하면 좋습니다.',
      ja: '不安定な方位 — 玄関は避け、キッチンを配置して吉方位へ向けると調和します。',
      de: 'Turbulente Richtung — Eingang meiden, gut für Herdplatzierung mit Ausrichtung ins Gute.',
    },
  },
  tuyetMenh: {
    key: 'tuyetMenh',
    good: false,
    rank: -4,
    label: { vi: 'Tuyệt Mệnh', en: 'Jue Ming (Severe Block)', zh: '绝命 (最凶)', ko: '절명 (최흉)', ja: '絶命 (最凶)', de: 'Jue Ming (Blockade)' },
    short: { vi: 'Tuyệt Mệnh', en: 'Avoid', zh: '绝命', ko: '절명', ja: '絶命', de: 'Meiden' },
    desc: {
      vi: 'Cung xấu nhất — tránh hướng cửa chính & phòng ngủ; nếu lỡ mua đất hướng này cần hóa giải kiến trúc kỹ.',
      en: 'Most unfavorable sector — avoid main door & bedroom; if land faces here, apply architectural remedies.',
      zh: '最不利方位 — 避免大门与主卧朝此方向；若已购房需通过玄关与布局化解。',
      ko: '최악의 흉방 — 현관과 침실을 피하고, 불가피할 경우 중문·파티션 등 건축적 보완이 필요합니다.',
      ja: '最も避けるべき方位 — 玄関・寝室を避け、既存物件では間取り・パーティションで調整します。',
      de: 'Ungünstigste Richtung — Eingang & Schlafzimmer meiden; bei Bestand architektonisch ausgleichen.',
    },
  },
}

// Bát Trạch Minh Cảnh exact lookup table per Kua number (1,2,3,4,6,7,8,9)
const KUA_DATA = {
  1: {
    kua: 1,
    group: 'east',
    trigram: { vi: 'Khảm', en: 'Kan (Water)', zh: '坎卦', ko: '감궁 (坎)', ja: '坎 (かん)', de: 'Kan (Wasser)' },
    el: 'thuy',
    dirs: { SE: 'sinhKhi', E: 'thienY', S: 'dienNien', N: 'phucVi', W: 'hoaHai', NW: 'lucSat', NE: 'nguQuy', SW: 'tuyetMenh' },
  },
  2: {
    kua: 2,
    group: 'west',
    trigram: { vi: 'Khôn', en: 'Kun (Earth)', zh: '坤卦', ko: '곤궁 (坤)', ja: '坤 (こん)', de: 'Kun (Erde)' },
    el: 'tho',
    dirs: { NE: 'sinhKhi', W: 'thienY', NW: 'dienNien', SW: 'phucVi', E: 'hoaHai', S: 'lucSat', SE: 'nguQuy', N: 'tuyetMenh' },
  },
  3: {
    kua: 3,
    group: 'east',
    trigram: { vi: 'Chấn', en: 'Zhen (Wood)', zh: '震卦', ko: '진궁 (震)', ja: '震 (しん)', de: 'Zhen (Holz)' },
    el: 'moc',
    dirs: { S: 'sinhKhi', N: 'thienY', SE: 'dienNien', E: 'phucVi', SW: 'hoaHai', NE: 'lucSat', NW: 'nguQuy', W: 'tuyetMenh' },
  },
  4: {
    kua: 4,
    group: 'east',
    trigram: { vi: 'Tốn', en: 'Xun (Wood)', zh: '巽卦', ko: '손궁 (巽)', ja: '巽 (そん)', de: 'Xun (Holz)' },
    el: 'moc',
    dirs: { N: 'sinhKhi', S: 'thienY', E: 'dienNien', SE: 'phucVi', NW: 'hoaHai', W: 'lucSat', SW: 'nguQuy', NE: 'tuyetMenh' },
  },
  6: {
    kua: 6,
    group: 'west',
    trigram: { vi: 'Càn', en: 'Qian (Metal)', zh: '乾卦', ko: '건궁 (乾)', ja: '乾 (けん)', de: 'Qian (Metall)' },
    el: 'kim',
    dirs: { W: 'sinhKhi', NE: 'thienY', SW: 'dienNien', NW: 'phucVi', SE: 'hoaHai', N: 'lucSat', E: 'nguQuy', S: 'tuyetMenh' },
  },
  7: {
    kua: 7,
    group: 'west',
    trigram: { vi: 'Đoài', en: 'Dui (Metal)', zh: '兑卦', ko: '태궁 (兌)', ja: '兌 (だ)', de: 'Dui (Metall)' },
    el: 'kim',
    dirs: { NW: 'sinhKhi', SW: 'thienY', NE: 'dienNien', W: 'phucVi', N: 'hoaHai', SE: 'lucSat', S: 'nguQuy', E: 'tuyetMenh' },
  },
  8: {
    kua: 8,
    group: 'west',
    trigram: { vi: 'Cấn', en: 'Gen (Earth)', zh: '艮卦', ko: '간궁 (艮)', ja: '艮 (ごん)', de: 'Gen (Erde)' },
    el: 'tho',
    dirs: { SW: 'sinhKhi', NW: 'thienY', W: 'dienNien', NE: 'phucVi', S: 'hoaHai', E: 'lucSat', N: 'nguQuy', SE: 'tuyetMenh' },
  },
  9: {
    kua: 9,
    group: 'east',
    trigram: { vi: 'Ly', en: 'Li (Fire)', zh: '离卦', ko: '이궁 (離)', ja: '離 (り)', de: 'Li (Feuer)' },
    el: 'hoa',
    dirs: { E: 'sinhKhi', SE: 'thienY', N: 'dienNien', S: 'phucVi', NE: 'hoaHai', SW: 'lucSat', W: 'nguQuy', NW: 'tuyetMenh' },
  },
}

// Tam Tai lookup by Chi index (0=Thân .. 11=Mùi)
// Thân(0)-Tý(4)-Thìn(8) -> Dần(6), Mão(7), Thìn(8)
// Dần(6)-Ngọ(10)-Tuất(2) -> Thân(0), Dậu(1), Tuất(2)
// Tỵ(9)-Dậu(1)-Sửu(5) -> Hợi(3), Tý(4), Sửu(5)
// Hợi(3)-Mão(7)-Mùi(11) -> Tỵ(9), Ngọ(10), Mùi(11)
const TAM_TAI_MAP = {
  0: [6, 7, 8], 4: [6, 7, 8], 8: [6, 7, 8],
  6: [0, 1, 2], 10: [0, 1, 2], 2: [0, 1, 2],
  9: [3, 4, 5], 1: [3, 4, 5], 5: [3, 4, 5],
  3: [9, 10, 11], 7: [9, 10, 11], 11: [9, 10, 11],
}

const HOANG_OC_PALACES = [
  { good: true, label: { vi: 'Nhất Cát (Tốt — an cư hanh thông)', en: 'First Auspicious (Great for homebuilding)', zh: '一吉（宜建宅安居）', ko: '일길 (건축 길년)', ja: '一吉（新築に最適）', de: 'Sehr günstig (Guter Hausbau)' } },
  { good: true, label: { vi: 'Nhị Nghi (Tốt — hưng vượng giàu sang)', en: 'Second Prosperity (Thriving household)', zh: '二宜（家宅兴旺）', ko: '이의 (번영의 해)', ja: '二宜（繁栄の年）', de: 'Günstig (Wohlstand)' } },
  { good: false, label: { vi: 'Tam Địa Sát (Phạm — bất lợi sức khỏe)', en: 'Third Restriction (Unfavorable for health)', zh: '三地煞（不利健康）', ko: '삼지살 (건강 주의)', ja: '三地殺（健康面に注意）', de: 'Ungünstig (Gesundheit achten)' } },
  { good: true, label: { vi: 'Tứ Tấn Tài (Tốt — phúc lộc tràn đầy)', en: 'Fourth Wealth (Abundant fortune)', zh: '四进财（福禄盈门）', ko: '사진재 (재물운 상승)', ja: '四進財（財運上昇）', de: 'Sehr günstig (Wohlstand)' } },
  { good: false, label: { vi: 'Ngũ Thọ Tử (Phạm — dễ chia rẽ bất hòa)', en: 'Fifth Friction (Prone to disharmony)', zh: '五受死（易生分歧）', ko: '오수사 (불화 주의)', ja: '五受死（不和に注意）', de: 'Ungünstig (Spannungen)' } },
  { good: false, label: { vi: 'Lục Hoang Ốc (Phạm — khó thành đạt)', en: 'Sixth Barren House (Avoid groundbreaking)', zh: '六荒屋（不宜动土）', ko: '육황옥 (착공 피함)', ja: '六荒屋（着工は控えめに）', de: 'Ungünstig (Baubeginn meiden)' } },
]

const KIM_LAU_TYPES = {
  1: { vi: 'Kim Lâu Thân (kỵ bản thân gia chủ)', en: 'Kim Lau — Self', zh: '金楼犯身', ko: '김루 (본인)', ja: '金楼（本人）', de: 'Kim Lau (Eigentümer)' },
  3: { vi: 'Kim Lâu Thê (kỵ người phối ngẫu)', en: 'Kim Lau — Spouse', zh: '金楼犯妻', ko: '김루 (배우자)', ja: '金楼（配偶者）', de: 'Kim Lau (Partner)' },
  6: { vi: 'Kim Lâu Tử (kỵ con cái)', en: 'Kim Lau — Children', zh: '金楼犯子', ko: '김루 (자녀)', ja: '金楼（子供）', de: 'Kim Lau (Kinder)' },
  8: { vi: 'Kim Lâu Súc (kỵ tài sản / gia súc)', en: 'Kim Lau — Assets', zh: '金楼犯畜', ko: '김루 (재산)', ja: '金楼（資産）', de: 'Kim Lau (Vermögen)' },
}

export function pickLang(obj, lang = 'vi') {
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  return obj[lang] || obj.vi || obj.en || ''
}

export function getDirectionLabel(dirKey, lang = 'vi') {
  const found = DIRECTIONS.find((d) => d.key === dirKey)
  return found ? pickLang(found.label, lang) : dirKey
}

/**
 * Computes full personal Bát Trạch & Ngũ Hành profile from Gregorian birth year & gender.
 */
export function calculatePersonProfile(birthYear, gender = 'male', lang = 'vi') {
  const year = Math.min(2050, Math.max(1920, Math.round(Number(birthYear) || 1990)))
  const isMale = gender !== 'female'

  const canIdx = ((year % 10) + 10) % 10
  const chiIdx = ((year % 12) + 12) % 12
  const canChi =
    lang === 'zh' || lang === 'ja' || lang === 'ko'
      ? `${(CAN_INTL[lang] || CAN_LIST)[canIdx]}${(CHI_INTL[lang] || CHI_LIST)[chiIdx]}`
      : `${(CAN_INTL[lang] || CAN_LIST)[canIdx]} ${(CHI_INTL[lang] || CHI_LIST)[chiIdx]}`

  const cycle60 = (((year - 4) % 60) + 60) % 60
  const napAmObj = NAP_AM_PAIRS[Math.floor(cycle60 / 2)] || NAP_AM_PAIRS[0]
  const element = ELEMENTS[napAmObj.el]

  // Exact universal Kua formula valid across 1900–2099
  const digitSum = (((year - 1) % 9) + 9) % 9 + 1
  let kuaNum
  if (isMale) {
    kuaNum = (11 - digitSum) % 9
    if (kuaNum === 0) kuaNum = 9
    if (kuaNum === 5) kuaNum = 2
  } else {
    kuaNum = (digitSum + 4) % 9
    if (kuaNum === 0) kuaNum = 9
    if (kuaNum === 5) kuaNum = 8
  }

  const kuaInfo = KUA_DATA[kuaNum]
  const directions = DIRECTIONS.map((d) => {
    const starKey = kuaInfo.dirs[d.key]
    const star = STAR_META[starKey]
    return {
      ...d,
      dirLabel: pickLang(d.label, lang),
      dirShort: pickLang(d.short, lang),
      starKey,
      starLabel: pickLang(star.label, lang),
      starShort: pickLang(star.short, lang),
      starDesc: pickLang(star.desc, lang),
      good: star.good,
      rank: star.rank,
    }
  })

  const goodDirections = [...directions].filter((d) => d.good).sort((a, b) => b.rank - a.rank)
  const badDirections = [...directions].filter((d) => !d.good).sort((a, b) => a.rank - b.rank)

  const groupLabel =
    kuaInfo.group === 'east'
      ? pickLang({ vi: 'Đông Tứ Mệnh', en: 'East Life Group', zh: '东四命', ko: '동사명 (東四命)', ja: '東四命', de: 'Ost-Lebensgruppe' }, lang)
      : pickLang({ vi: 'Tây Tứ Mệnh', en: 'West Life Group', zh: '西四命', ko: '서사명 (西四命)', ja: '西四命', de: 'West-Lebensgruppe' }, lang)

  return {
    year,
    gender: isMale ? 'male' : 'female',
    canIdx,
    chiIdx,
    canChi,
    napAmName: pickLang(napAmObj, lang),
    elementKey: element.key,
    elementLabel: pickLang(element.label, lang),
    element,
    kua: kuaNum,
    trigram: pickLang(kuaInfo.trigram, lang),
    group: kuaInfo.group,
    groupLabel,
    directions,
    goodDirections,
    badDirections,
    bestDir: goodDirections[0],
    healthDir: goodDirections.find((d) => d.starKey === 'thienY') || goodDirections[1],
    harmonyDir: goodDirections.find((d) => d.starKey === 'dienNien') || goodDirections[2],
    clarityDir: goodDirections.find((d) => d.starKey === 'phucVi') || goodDirections[3],
    kitchenBaseDir: badDirections.find((d) => d.starKey === 'nguQuy') || badDirections[0],
  }
}

/**
 * Checks traditional Vietnamese construction auspiciousness (Tam Tai, Kim Lâu, Hoang Ốc).
 */
export function evaluateBuildYear(birthYear, buildYear, lang = 'vi') {
  const bYear = Number(birthYear) || 1990
  const targetYear = Number(buildYear) || new Date().getFullYear()
  const lunarAge = Math.max(1, targetYear - bYear + 1)

  const birthChi = ((bYear % 12) + 12) % 12
  const targetChi = ((targetYear % 12) + 12) % 12
  const tamTaiBad = (TAM_TAI_MAP[birthChi] || []).includes(targetChi)

  const klRem = lunarAge % 9
  const kimLauBad = Boolean(KIM_LAU_TYPES[klRem])
  const kimLauDetail = kimLauBad ? pickLang(KIM_LAU_TYPES[klRem], lang) : ''

  const hoIdx = lunarAge < 10 ? (lunarAge - 1) % 6 : (Math.floor(lunarAge / 10) - 1 + (lunarAge % 10)) % 6
  const hoPalace = HOANG_OC_PALACES[((hoIdx % 6) + 6) % 6]
  const hoangOcBad = !hoPalace.good

  const violations = (tamTaiBad ? 1 : 0) + (kimLauBad ? 1 : 0) + (hoangOcBad ? 1 : 0)
  const isGreat = violations === 0

  return {
    targetYear,
    lunarAge,
    tamTaiBad,
    kimLauBad,
    kimLauDetail,
    hoangOcBad,
    hoangOcLabel: pickLang(hoPalace.label, lang),
    violations,
    isGreat,
  }
}

export function findNextGoodBuildYears(birthYear, startYear, count = 3, lang = 'vi') {
  const results = []
  const base = Number(startYear) || new Date().getFullYear()
  for (let y = base; y <= base + 20 && results.length < count; y += 1) {
    const check = evaluateBuildYear(birthYear, y, lang)
    if (check.isGreat) results.push(y)
  }
  return results
}

/**
 * Analyzes Five-Element compatibility and Bát Trạch directional synergy for a Couple (2 partners).
 */
export function analyzeCoupleCompatibility(p1, p2, lang = 'vi') {
  const e1 = ELEMENTS[p1.elementKey]
  const e2 = ELEMENTS[p2.elementKey]

  let elementRelation = 'neutral'
  let bridgeElementKey = null
  let elementScore = 82

  if (e1.key === e2.key) {
    elementRelation = 'same'
    elementScore = 88
  } else if (e1.generates === e2.key || e2.generates === e1.key) {
    elementRelation = 'generating'
    elementScore = 96
  } else if (e1.overcomes === e2.key || e2.overcomes === e1.key) {
    elementRelation = 'clashing'
    elementScore = 68
    // Find mediating bridge element (A overcomes B -> C where A generates C and C generates B)
    const dominant = e1.overcomes === e2.key ? e1 : e2
    bridgeElementKey = dominant.generates
  }

  const sameGroup = p1.group === p2.group
  const totalScore = Math.round((elementScore + (sameGroup ? 98 : 74)) / 2)

  // Combine directional rankings across both partners
  const combinedDirections = DIRECTIONS.map((d) => {
    const d1 = p1.directions.find((x) => x.key === d.key)
    const d2 = p2.directions.find((x) => x.key === d.key)
    const combinedRank = (d1?.rank || 0) + (d2?.rank || 0)
    const bothGood = Boolean(d1?.good && d2?.good)
    const oneGood = Boolean(d1?.good || d2?.good)
    return {
      ...d,
      dirLabel: pickLang(d.label, lang),
      dirShort: pickLang(d.short, lang),
      p1Star: d1,
      p2Star: d2,
      combinedRank,
      bothGood,
      oneGood,
      good: sameGroup ? bothGood : Boolean(d1?.good),
    }
  })

  const bestSharedDirs = [...combinedDirections]
    .filter((d) => (sameGroup ? d.bothGood : d.p1Star.good))
    .sort((a, b) => b.combinedRank - a.combinedRank)

  const elementRelationLabel = {
    generating: pickLang({ vi: 'Tương Sinh Đại Cát', en: 'Mutually Generating (Ideal)', zh: '五行相生（大吉）', ko: '오행 상생 (최상)', ja: '五行相生（大吉）', de: 'Harmonisch Nährend (Ideal)' }, lang),
    same: pickLang({ vi: 'Bình Hòa Đồng Mệnh', en: 'Harmonious Same Element', zh: '同气比和（吉）', ko: '동일 오행 (조화)', ja: '比和（安定調和）', de: 'Ausgeglichen (Gleiches Element)' }, lang),
    clashing: pickLang({ vi: 'Cần Trung Hòa Không Gian', en: 'Balanced via Bridge Element', zh: '需以通关色彩材质调和', ko: '중화 컬러·소재로 균형 필요', ja: '中間要素の素材・色彩で調和', de: 'Ausgleich über Brücken-Element' }, lang),
    neutral: pickLang({ vi: 'Bình Hòa', en: 'Balanced', zh: '平和', ko: '균형', ja: '調和', de: 'Ausgeglichen' }, lang),
  }[elementRelation]

  const bridgeEl = bridgeElementKey ? ELEMENTS[bridgeElementKey] : null

  const paletteSwatches = bridgeEl
    ? [...bridgeEl.swatches.slice(0, 2), e1.swatches[0], e2.swatches[0]]
    : [...e1.swatches.slice(0, 2), ...e2.swatches.slice(0, 2)]

  // Deduplicate swatches by hex
  const uniqueSwatches = []
  const seenHex = new Set()
  for (const sw of paletteSwatches) {
    if (sw && !seenHex.has(sw.hex)) {
      seenHex.add(sw.hex)
      uniqueSwatches.push(sw)
    }
  }

  return {
    sameGroup,
    elementRelation,
    elementRelationLabel,
    bridgeElementKey,
    bridgeElement: bridgeEl,
    totalScore,
    combinedDirections,
    bestSharedDirs,
    recommendedSwatches: uniqueSwatches.slice(0, 4),
  }
}

/**
 * Evaluates a specific existing house/land facing direction and provides non-superstitious
 * contemporary architectural remedies if unfavorable.
 */
export function evaluateHouseDirection(dirKey, p1, p2 = null, lang = 'vi') {
  if (!dirKey) return null
  const d1 = p1.directions.find((d) => d.key === dirKey)
  if (!d1) return null
  const d2 = p2 ? p2.directions.find((d) => d.key === dirKey) : null
  const dirLabel = getDirectionLabel(dirKey, lang)

  const bothGood = d2 ? d1.good && d2.good : d1.good
  const splitMatch = d2 ? d1.good !== d2.good : false

  let status = 'great'
  let stars = 5
  if (bothGood) {
    status = d1.rank >= 3 ? 'great' : 'good'
    stars = d1.rank >= 3 ? 5 : 4
  } else if (splitMatch) {
    status = 'mixed'
    stars = 3
  } else {
    status = d1.rank <= -3 ? 'remedy-strong' : 'remedy'
    stars = d1.rank <= -3 ? 2 : 3
  }

  const remedyTips = []
  if (status === 'great' || status === 'good') {
    remedyTips.push(
      pickLang({
        vi: `Hướng ${dirLabel} rơi vào cung ${d1.starLabel} — rất thuận lợi để mở cửa chính đón sinh khí tự nhiên, tối ưu thông gió chéo và ánh sáng ban ngày.`,
        en: `${dirLabel} aligns with ${d1.starLabel} — ideal for opening the main entrance to welcome natural ventilation, daylight, and positive energy flow.`,
        zh: `${dirLabel}落入${d1.starLabel} — 非常适合作为主入口，最大化自然采光与穿堂通风。`,
        ko: `${dirLabel} 방향은 ${d1.starLabel}에 해당해 주출입구·자연 채광·맞통풍 설계에 매우 유리합니다.`,
        ja: `${dirLabel}は${d1.starLabel}にあたり、玄関配置・自然採光・通風計画に非常に好適です。`,
        de: `${dirLabel} liegt im Sektor ${d1.starLabel} — ideal für Haupteingang, Tageslicht & Querlüftung.`,
      }, lang),
    )
    remedyTips.push(
      pickLang({
        vi: `Đặt tọa bếp tại cung ${p1.kitchenBaseDir.dirLabel} (${p1.kitchenBaseDir.starShort}) và xoay hướng bếp nhìn về ${p1.bestDir.dirLabel} để giữ vượng khí lâu dài.`,
        en: `Anchor the kitchen stove in ${p1.kitchenBaseDir.dirLabel} (${p1.kitchenBaseDir.starShort}) facing ${p1.bestDir.dirLabel} to maintain sustained balance.`,
        zh: `建议灶台坐落${p1.kitchenBaseDir.dirLabel}（${p1.kitchenBaseDir.starShort}）并朝向${p1.bestDir.dirLabel}，实现坐凶朝吉。`,
        ko: `주방 화구는 ${p1.kitchenBaseDir.dirLabel}(${p1.kitchenBaseDir.starShort})에 두고 ${p1.bestDir.dirLabel} 방향을 바라보도록 배치하세요.`,
        ja: `キッチンは${p1.kitchenBaseDir.dirLabel}（${p1.kitchenBaseDir.starShort}）に配置し、${p1.bestDir.dirLabel}を向く構成が理想です。`,
        de: `Platzieren Sie den Kochbereich im Sektor ${p1.kitchenBaseDir.dirLabel} mit Ausrichtung nach ${p1.bestDir.dirLabel}.`,
      }, lang),
    )
  } else if (status === 'mixed' && d2) {
    const favored = d1.good ? p1 : p2
    const other = d1.good ? p2 : p1
    remedyTips.push(
      pickLang({
        vi: `Hướng ${dirLabel} hợp cung tốt cho gia chủ sinh năm ${favored.year} nhưng cần hỗ trợ thêm cho người sinh năm ${other.year} bằng bố trí nội thất phân vùng.`,
        en: `${dirLabel} strongly favors the ${favored.year} partner; balance the ${other.year} partner through dedicated interior orientation.`,
        zh: `${dirLabel}对${favored.year}年一方大吉，可通过室内分区朝向精准补足${other.year}年一方的气场。`,
        ko: `${dirLabel} 방향은 ${favored.year}년생에게 길하며, ${other.year}년생을 위해 침실·서재 방향을 보완 설계하세요.`,
        ja: `${dirLabel}は${favored.year}年生まれに好適。${other.year}年生まれの方は寝室・書斎の向きで調和させます。`,
        de: `${dirLabel} begünstigt den Jahrgang ${favored.year}; den Partner (${other.year}) über Schlafzimmer & Arbeitsplatz ausgleichen.`,
      }, lang),
    )
    remedyTips.push(
      pickLang({
        vi: `Giải pháp kiến trúc: xoay đầu giường phòng ngủ chính hoặc bàn làm việc của người sinh năm ${other.year} về hướng ${other.bestDir.dirLabel} (${other.bestDir.starShort}) hoặc ${other.healthDir.dirLabel}.`,
        en: `Architectural balance: orient the master bedhead or study desk for the ${other.year} partner toward ${other.bestDir.dirLabel} (${other.bestDir.starShort}) or ${other.healthDir.dirLabel}.`,
        zh: `建筑平衡方案：将${other.year}年一方的床头或办公桌朝向${other.bestDir.dirLabel}（${other.bestDir.starShort}）或${other.healthDir.dirLabel}。`,
        ko: `건축 균형 해법: ${other.year}년생의 침대 헤드나 책상을 ${other.bestDir.dirLabel}(${other.bestDir.starShort}) 또는 ${other.healthDir.dirLabel} 방향으로 배치하세요.`,
        ja: `設計バランス策：${other.year}年生まれの方のベッドヘッドやデスクを${other.bestDir.dirLabel}または${other.healthDir.dirLabel}向きに。`,
        de: `Architektur-Lösung: Bettkopf oder Schreibtisch für ${other.year} nach ${other.bestDir.dirLabel} oder ${other.healthDir.dirLabel} ausrichten.`,
      }, lang),
    )
  } else {
    remedyTips.push(
      pickLang({
        vi: `Thiết kế sảnh đệm (Foyer) + vách lam gỗ / CNC nghệ thuật ngay sau cửa chính để bẻ dòng khí vào nhà hướng mềm mại về cung ${p1.bestDir.dirLabel} (${p1.bestDir.starShort}).`,
        en: `Design an architectural foyer with timber slats or bespoke screen right inside the entry to gently redirect airflow toward ${p1.bestDir.dirLabel} (${p1.bestDir.starShort}).`,
        zh: `在入户处增设玄关缓冲与木格栅隔断，将入室气流柔和引导至${p1.bestDir.dirLabel}（${p1.bestDir.starShort}）吉方。`,
        ko: `현관에 중문과 우드 루버 파티션을 설계해 실내 동선과 기류를 ${p1.bestDir.dirLabel}(${p1.bestDir.starShort}) 방향으로 부드럽게 유도하세요.`,
        ja: `玄関に前室と木製ルーバーを設け、室内の気流を${p1.bestDir.dirLabel}（${p1.bestDir.starShort}）方向へ穏やかに導きます。`,
        de: `Schaffen Sie ein Entrée mit Holzlamellen-Raumteiler, um den Raumfluss sanft Richtung ${p1.bestDir.dirLabel} zu lenken.`,
      }, lang),
    )
    remedyTips.push(
      pickLang({
        vi: `Áp dụng nguyên tắc "Đa cát thắng tiểu hung": xoay mặt bếp về ${p1.bestDir.dirLabel}, đặt phòng ngủ chính hướng ${p1.healthDir.dirLabel} (${p1.healthDir.starShort}) và dùng bảng vật liệu hợp mệnh ${p1.elementLabel}.`,
        en: `Apply "Multiple Auspicious Zones": face the kitchen toward ${p1.bestDir.dirLabel}, anchor the master bedroom in ${p1.healthDir.dirLabel} (${p1.healthDir.starShort}), and use ${p1.elementLabel}-harmonious materials.`,
        zh: `运用“多吉胜小凶”原则：厨房朝${p1.bestDir.dirLabel}，主卧置于${p1.healthDir.dirLabel}（${p1.healthDir.starShort}），并搭配契合${p1.elementLabel}命的材质色系。`,
        ko: `'다길승소흉' 원칙 적용: 주방은 ${p1.bestDir.dirLabel}향, 안방은 ${p1.healthDir.dirLabel}(${p1.healthDir.starShort}) 배치 및 ${p1.elementLabel} 오행 마감재를 활용하세요.`,
        ja: `「多吉勝小凶」の原則：キッチンは${p1.bestDir.dirLabel}向き、主寝室は${p1.healthDir.dirLabel}、さらに${p1.elementLabel}に調和する素材を採用します。`,
        de: `Prinzip des Ausgleichs: Küche nach ${p1.bestDir.dirLabel}, Hauptschlafzimmer nach ${p1.healthDir.dirLabel} und passende ${p1.elementLabel}-Materialien einsetzen.`,
      }, lang),
    )
    remedyTips.push(
      pickLang({
        vi: `Nếu là nhà phố/biệt thự có 2 mặt thoáng hoặc sân vườn, ưu tiên thiết kế cửa phụ / lối đi sân vườn mở về hướng ${p1.bestDir.dirLabel} hoặc ${p1.harmonyDir.dirLabel} để tăng cường vượng khí.`,
        en: `For townhouses or villas with garden access, elevate secondary courtyard openings toward ${p1.bestDir.dirLabel} or ${p1.harmonyDir.dirLabel} to amplify natural positive flow.`,
        zh: `若为带庭院的别墅或联排住宅，可在${p1.bestDir.dirLabel}或${p1.harmonyDir.dirLabel}侧设计庭院入户门与大面采光窗。`,
        ko: `정원이나 측면 개방이 가능한 단독·타운하우스라면 ${p1.bestDir.dirLabel} 또는 ${p1.harmonyDir.dirLabel} 방향으로 보조 출입구·창호를 계획하세요.`,
        ja: `庭付きの戸建て・ヴィラでは、${p1.bestDir.dirLabel}または${p1.harmonyDir.dirLabel}側にサブエントランスや大開口を計画すると効果的です。`,
        de: `Bei Villen oder Gartenhäusern lohnt ein Nebenzugang oder großes Fenster Richtung ${p1.bestDir.dirLabel} bzw. ${p1.harmonyDir.dirLabel}.`,
      }, lang),
    )
  }

  return {
    dirKey,
    dirLabel,
    status,
    stars,
    p1Star: d1,
    p2Star: d2,
    remedyTips,
  }
}
