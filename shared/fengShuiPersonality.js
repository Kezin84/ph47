/**
 * PH_47 DESIGN — Personal Character & Architectural Living Style Engine
 * Synthesizes:
 *  1. Cung Phi Bát Quái (Kua 1,2,3,4,6,7,8,9) × Gender (Male / Female)
 *  2. Exact Date of Birth (Day + Month + Year) -> Life Path Number (1–9, 11, 22, 33)
 *  3. Eastern Solar Season (Lập Xuân / Lập Hạ / Lập Thu / Lập Đông from Day + Month)
 *  4. Five-Element Nạp Âm -> Architectural Living Taste & Spatial Balance
 * Supports 6 languages: vi, en, zh, ko, ja, de.
 */

function pick(obj, lang = 'vi') {
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  return obj[lang] || obj.vi || obj.en || ''
}

function pickList(obj, lang = 'vi') {
  if (!obj) return []
  return obj[lang] || obj.vi || obj.en || []
}

function reduceNumerology(n) {
  let val = Math.abs(Math.trunc(Number(n) || 0))
  while (val > 9 && val !== 11 && val !== 22 && val !== 33) {
    val = String(val)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0)
  }
  return val || 1
}

export function calculateLifePathNumber(day, month, year) {
  const sum = `${Math.trunc(Number(day) || 1)}${Math.trunc(Number(month) || 1)}${Math.trunc(Number(year) || 1990)}`
    .split('')
    .reduce((acc, ch) => acc + (Number(ch) || 0), 0)
  return reduceNumerology(sum)
}

export function resolveBirthSeason(day, month) {
  const md = (Number(month) || 6) * 100 + (Number(day) || 15)
  if (md >= 204 && md <= 505) return 'spring'
  if (md >= 506 && md <= 807) return 'summer'
  if (md >= 808 && md <= 1107) return 'autumn'
  return 'winter'
}

const KUA_GENDER_PERSONALITY = {
  1: {
    male: {
      archetype: {
        vi: 'Thâm Trầm & Linh Hoạt',
        en: 'Reflective & Adaptable Strategist',
        zh: '沉稳深邃 · 机敏善变',
        ko: '깊이 있는 유연한 전략가',
        ja: '思慮深く柔軟な知性派',
        de: 'Tiefgründig & Flexibel',
      },
      traits: {
        vi: ['Sâu sắc', 'Nhạy bén', 'Ứng biến giỏi'],
        en: ['Thoughtful', 'Perceptive', 'Adaptable'],
        zh: ['深谋远虑', '敏锐', '应变力强'],
        ko: ['사려 깊음', '통찰력', '유연함'],
        ja: ['思慮深い', '洞察力', '柔軟性'],
        de: ['Weitsichtig', 'Feinfühlig', 'Anpassungsfähig'],
      },
      core: {
        vi: 'Bạn sở hữu tư duy chiều sâu, biết quan sát kỹ trước khi hành động và xử lý tình huống mềm mỏng nhưng rất chắc chắn.',
        en: 'You combine quiet depth with sharp observation, navigating challenges calmly through intellect and adaptability rather than force.',
        zh: '你思维深邃，善于洞察局势，处事以柔克刚、谋定而后动。',
        ko: '깊은 통찰과 차분한 판단력을 갖추어 어떤 상황에서도 유연하고 안정적으로 해법을 찾습니다.',
        ja: '物事の本質を見抜く深い観察力を持ち、柔軟かつ冷静に最適解を導き出すタイプです。',
        de: 'Sie verbinden ruhige Tiefe mit scharfer Beobachtungsgabe und lösen Aufgaben überlegt statt impulsiv.',
      },
    },
    female: {
      archetype: {
        vi: 'Tinh Tế & Giàu Trực Giác',
        en: 'Intuitive & Quietly Poised',
        zh: '温润细腻 · 直觉敏锐',
        ko: '섬세하고 직관적인 감성파',
        ja: '繊細で直感豊かな知性美',
        de: 'Intuitiv & Stilvoll-Ruhig',
      },
      traits: {
        vi: ['Tinh tế', 'Trực giác mạnh', 'Sâu lắng'],
        en: ['Refined', 'Intuitive', 'Composed'],
        zh: ['细腻雅致', '直觉敏锐', '内敛笃定'],
        ko: ['섬세함', '직관력', '내면의 단단함'],
        ja: ['繊細', '直感力', '芯の強さ'],
        de: ['Feinsinnig', 'Intuitiv', 'Ausgeglichen'],
      },
      core: {
        vi: 'Vẻ ngoài dịu nhẹ nhưng nội tâm vững vàng; bạn có trực giác rất nhạy với con người, cảm xúc và sự hài hòa của cái đẹp.',
        en: 'Graceful on the outside yet remarkably resilient within, you read people and atmosphere effortlessly with refined emotional intelligence.',
        zh: '外柔内刚、心思细腻，对人情氛围与空间美感有着天生的直觉与品味。',
        ko: '부드러운 외면 속에 단단한 내면을 지녔으며, 사람과 공간의 분위기를 섬세하게 읽어냅니다.',
        ja: '柔らかな雰囲気の奥に揺るぎない芯を持ち、人や空間の調和を感じ取る高い美意識があります。',
        de: 'Nach außen sanft, im Kern ausgesprochen stark — Sie spüren Stimmungen und Ästhetik mit großer Klarheit.',
      },
    },
  },
  2: {
    male: {
      archetype: {
        vi: 'Điềm Đạm & Đáng Tin Cậy',
        en: 'Grounded & Dependable Pillar',
        zh: '敦厚稳重 · 值得信赖',
        ko: '든든하고 성실한 조율자',
        ja: '誠実で包容力ある大黒柱',
        de: 'Verlässlich & Bodenständig',
      },
      traits: {
        vi: ['Trách nhiệm', 'Kiên nhẫn', 'Trọng gia đình'],
        en: ['Dependable', 'Patient', 'Family-First'],
        zh: ['有担当', '耐心沉稳', '顾家重情'],
        ko: ['책임감', '인내심', '가족 중심'],
        ja: ['責任感', '忍耐強い', '家族思い'],
        de: ['Verantwortungsvoll', 'Geduldig', 'Familienorientiert'],
      },
      core: {
        vi: 'Bạn điềm tĩnh, sống có trước có sau, kiên nhẫn xây dựng nền tảng bền vững và luôn là điểm tựa an yên cho người thân.',
        en: 'Steady, patient, and deeply trustworthy, you build lasting foundations step by step and naturally become the calm anchor for loved ones.',
        zh: '你性格沉稳宽厚，脚踏实地积累长远根基，是家人最安心的依靠。',
        ko: '차분하고 묵직한 성품으로 탄탄한 기반을 다지며 가족에게 가장 든든한 버팀목이 됩니다.',
        ja: '落ち着いた誠実さで確かな土台を築き、大切な人々にとって心強い支えとなる存在です。',
        de: 'Ruhig, beständig und ausgesprochen loyal — Sie schaffen langfristige Sicherheit für Ihre Familie.',
      },
    },
    female: {
      archetype: {
        vi: 'Bao Dung & Chu Toàn',
        en: 'Warm & Gracious Nurturer',
        zh: '温婉包容 · 细致周全',
        ko: '따뜻하고 세심한 포용가',
        ja: '温かく気配り上手な調和派',
        de: 'Warmherzig & Umsichtig',
      },
      traits: {
        vi: ['Chu toàn', 'Ấm áp', 'Khéo vun vén'],
        en: ['Warm', 'Thoughtful', 'Harmonizing'],
        zh: ['细致周全', '温柔包容', '善理家宅'],
        ko: ['세심함', '포용력', '조화로움'],
        ja: ['気配り上手', '包容力', '調和力'],
        de: ['Fürsorglich', 'Ausgleichend', 'Detailbewusst'],
      },
      core: {
        vi: 'Bạn giàu lòng thấu cảm, khéo léo chăm chút từng chi tiết nhỏ trong đời sống và luôn biết cách giữ nhịp gia đạo êm ấm.',
        en: 'Empathetic, attentive, and quietly capable, you notice the subtle details that turn a house into a serene, welcoming sanctuary.',
        zh: '你善解人意、细致入微，懂得用温柔与条理将家打理得舒适而富有归属感。',
        ko: '깊은 공감 능력과 세심한 배려로 일상의 작은 디테일까지 따뜻하게 채워 나갑니다.',
        ja: '細やかな気遣いと豊かな包容力で、暮らしの一つひとつを心地よく整える才能があります。',
        de: 'Mit viel Einfühlungsvermögen und Sinn für Details verwandeln Sie jeden Raum in ein harmonisches Zuhause.',
      },
    },
  },
  3: {
    male: {
      archetype: {
        vi: 'Quyết Đoán & Tiên Phong',
        en: 'Decisive & Dynamic Pioneer',
        zh: '果敢进取 · 雷厉风行',
        ko: '추진력 강한 개척자',
        ja: '行動力あふれる開拓者',
        de: 'Entschlossen & Dynamisch',
      },
      traits: {
        vi: ['Quyết đoán', 'Nhiệt huyết', 'Thẳng thắn'],
        en: ['Decisive', 'Driven', 'Direct'],
        zh: ['果断干练', '行动力强', '坦率真诚'],
        ko: ['결단력', '추진력', '솔직함'],
        ja: ['決断力', '行動力', '率直'],
        de: ['Zielstrebig', 'Tatkraft', 'Direkt'],
      },
      core: {
        vi: 'Bạn giàu sinh lực, dám nghĩ dám làm, xử lý công việc tốc độ cao và luôn mang tinh thần bứt phá dẫn đầu.',
        en: 'Action-oriented, candid, and energetic, you embrace bold goals and thrive when momentum and clarity move together.',
        zh: '你精力充沛、敢想敢干，做事干脆利落，天生具备开拓局面的冲劲与领导力。',
        ko: '생동감 넘치고 솔직한 에너지로 목표를 빠르게 실행하며 주변을 이끄는 힘이 있습니다.',
        ja: '前向きなエネルギーとスピード感を持ち、新しい挑戦を切り拓くリーダー気質を備えています。',
        de: 'Tatkräftig, offen und mutig — Sie setzen Visionen zügig um und bringen klare Dynamik in jedes Vorhaben.',
      },
    },
    female: {
      archetype: {
        vi: 'Năng Động & Độc Lập',
        en: 'Vibrant & Independent Spirit',
        zh: '独立明快 · 充满朝气',
        ko: '주체적이고 활기찬 리더',
        ja: '自立心と活気に満ちた表現者',
        de: 'Lebendig & Eigenständig',
      },
      traits: {
        vi: ['Độc lập', 'Sáng tạo', 'Truyền cảm hứng'],
        en: ['Independent', 'Energetic', 'Inspiring'],
        zh: ['独立自主', '朝气蓬勃', '感染力强'],
        ko: ['독립적', '긍정 에너지', '주도적'],
        ja: ['自立心', 'ポジティブ', '発信力'],
        de: ['Unabhängig', 'Lebensfroh', 'Inspirierend'],
      },
      core: {
        vi: 'Bạn hiện đại, chủ động trong lựa chọn sống, giàu năng lượng tích cực và luôn thổi luồng sinh khí tươi mới cho mọi người xung quanh.',
        en: 'Modern, self-directed, and uplifting, you shape life on your own terms and bring bright optimism into every room you enter.',
        zh: '你思想现代、独立果断，总能以乐观积极的能量点亮身边人的日常。',
        ko: '현대적이고 주체적인 감각으로 자신의 삶을 개척하며 주변에 밝은 활력을 불어넣습니다.',
        ja: '現代的で自立した価値観を持ち、明るく前向きな魅力で周囲を自然と元気づけます。',
        de: 'Modern, selbstbestimmt und optimistisch — Sie gestalten Ihr Leben aktiv und strahlen frische Energie aus.',
      },
    },
  },
  4: {
    male: {
      archetype: {
        vi: 'Lịch Thiệp & Tinh Anh',
        en: 'Cultured & Diplomatic Thinker',
        zh: '温润儒雅 · 善于通融',
        ko: '세련되고 유연한 소통가',
        ja: '品格あるスマートな調和派',
        de: 'Kultiviert & Diplomatisch',
      },
      traits: {
        vi: ['Khéo giao tiếp', 'Ngăn nắp', 'Linh hoạt'],
        en: ['Diplomatic', 'Orderly', 'Refined'],
        zh: ['温润得体', '条理清晰', '善结良缘'],
        ko: ['소통 능력', '정돈된 감각', '유연함'],
        ja: ['社交上手', '端正', 'スマート'],
        de: ['Diplomatisch', 'Strukturiert', 'Stilsicher'],
      },
      core: {
        vi: 'Bạn mềm mỏng trong ứng xử, khéo kết nối đối tác, tư duy gọn gàng và có con mắt thẩm mỹ rất chỉn chu.',
        en: 'Tactful, articulate, and naturally poised, you connect easily with others while maintaining high standards of order and taste.',
        zh: '你待人儒雅有礼、长于沟通协作，思维有条理且注重生活品质与审美。',
        ko: '부드러운 화법과 세련된 매너로 신뢰를 얻으며, 정돈된 질서와 품격 있는 취향을 중시합니다.',
        ja: '物腰が柔らかく対人調和に優れ、洗練された美意識と丁寧な仕事ぶりが持ち味です。',
        de: 'Gewandt, kommunikativ und kultiviert — Sie verbinden diplomatisches Geschick mit klarem Sinn für Ordnung.',
      },
    },
    female: {
      archetype: {
        vi: 'Thanh Lịch & Duy Mỹ',
        en: 'Graceful & Aesthetic Curator',
        zh: '清雅温婉 · 极具审美',
        ko: '우아하고 감각적인 미학가',
        ja: '優雅で洗練された審美眼',
        de: 'Elegant & Ästhetisch',
      },
      traits: {
        vi: ['Thanh lịch', 'Duy mỹ', 'Uyển chuyển'],
        en: ['Graceful', 'Aesthetic', 'Tactful'],
        zh: ['优雅从容', '审美出众', '蕙质兰心'],
        ko: ['우아함', '탁월한 미감', '세련됨'],
        ja: ['優雅', '審美眼', 'しなやか'],
        de: ['Elegant', 'Ästhetisch', 'Feinfühlig'],
      },
      core: {
        vi: 'Bạn sở hữu gu thẩm mỹ tinh tế bẩm sinh, thích sự gọn gàng thanh thoát và ứng xử nhẹ nhàng nhưng cực kỳ khéo léo.',
        en: 'With an innate eye for proportion and beauty, you gravitate toward serene elegance and handle relationships with effortless grace.',
        zh: '你天生拥有出众的审美品味，钟爱清雅整洁的格调，待人接物如沐春风。',
        ko: '타고난 미적 감각과 단정한 취향을 지녔으며, 부드럽고 세련된 태도로 조화를 이룹니다.',
        ja: '生まれながらの洗練された美意識を持ち、端正で気品ある暮らしとしなやかな対人力を備えています。',
        de: 'Mit natürlichem Sinn für Proportionen und Eleganz schaffen Sie mühelos stilvolle Harmonie.',
      },
    },
  },
  6: {
    male: {
      archetype: {
        vi: 'Bản Lĩnh & Chuẩn Mực',
        en: 'Visionary & Principled Leader',
        zh: '格局宏大 · 刚毅守信',
        ko: '품격과 원칙을 지닌 리더',
        ja: '揺るぎない信念の統率者',
        de: 'Souverän & Prinzipientreu',
      },
      traits: {
        vi: ['Lãnh đạo', 'Chính trực', 'Tiêu chuẩn cao'],
        en: ['Commanding', 'Principled', 'High-Standard'],
        zh: ['领袖气质', '正直守信', '追求极致'],
        ko: ['리더십', '원칙주의', '높은 기준'],
        ja: ['統率力', '誠実', '高い基準'],
        de: ['Führungsstark', 'Integriert', 'Anspruchsvoll'],
      },
      core: {
        vi: 'Bạn có tố chất dẫn dắt tự nhiên, tư duy mạch lạc, coi trọng chữ tín và luôn hướng tới những giá trị bề thế, chuẩn mực dài lâu.',
        en: 'Naturally decisive and principled, you value integrity, clear structure, and enduring quality in both career and home.',
        zh: '你天生具有领导格局，思维清晰、重诺守信，追求经得起时间检验的品质与高度。',
        ko: '타고난 리더십과 명확한 기준을 갖추어 신뢰를 중시하며, 시간이 지나도 변치 않는 품격을 추구합니다.',
        ja: '確固たる軸と先見性を備え、信頼と本質的な品質を重んじる風格あるリーダー気質です。',
        de: 'Klar strukturiert, integer und souverän — Sie schätzen bleibende Qualität und klare Maßstäbe.',
      },
    },
    female: {
      archetype: {
        vi: 'Tự Chủ & Khí Chất Sang Trọng',
        en: 'Poised & Accomplished Executive',
        zh: '干练独立 · 气度不凡',
        ko: '당당하고 품격 있는 리더',
        ja: '自立と気品を兼ね備えた実力派',
        de: 'Souverän & Stilbewusst',
      },
      traits: {
        vi: ['Tự chủ', 'Sắc sảo', 'Khí chất'],
        en: ['Self-Assured', 'Sharp', 'Distinguished'],
        zh: ['独立干练', '眼光独到', '气度高雅'],
        ko: ['당당함', '명석함', '품격'],
        ja: ['自立', '明晰', '気品'],
        de: ['Selbstbewusst', 'Klarsichtig', 'Repräsentativ'],
      },
      core: {
        vi: 'Bạn bản lĩnh, độc lập, có tiêu chuẩn thẩm mỹ rất cao; sắc sảo trong công việc nhưng sống trọn nghĩa tình với gia đình.',
        en: 'Independent, poised, and discerning, you bring decisive clarity to your ambitions while remaining fiercely loyal to those you love.',
        zh: '你独立自信、审美高阶，在事业中果断出众，对家人挚友则深情重义。',
        ko: '명석한 판단력과 높은 안목을 지닌 당당한 성품으로, 일에서는 프로페셔널하고 가족에게는 깊은 신뢰를 줍니다.',
        ja: '高い美意識と確かな判断力を持ち、社会での活躍と大切な人への深い誠意を両立させます。',
        de: 'Selbstbewusst, anspruchsvoll und verlässlich — Sie verbinden klare Ambition mit tiefer Loyalität.',
      },
    },
  },
  7: {
    male: {
      archetype: {
        vi: 'Hào Hoa & Nhạy Bén',
        en: 'Charismatic & Perceptive Connoisseur',
        zh: '风度翩翩 · 聪敏善交',
        ko: '매력적이고 감각적인 사교가',
        ja: '華やかでセンス豊かな社交派',
        de: 'Charmant & Lebensklug',
      },
      traits: {
        vi: ['Cởi mở', 'Có gu sống', 'Khéo ứng xử'],
        en: ['Charismatic', 'Refined Taste', 'Sociable'],
        zh: ['风度儒雅', '懂享生活', '长袖善舞'],
        ko: ['매력적', '세련된 취향', '친화력'],
        ja: ['魅力的', '洗練センス', '社交的'],
        de: ['Charmant', 'Genussvoll', 'Kontaktfreudig'],
      },
      core: {
        vi: 'Bạn dễ tạo thiện cảm, nhanh nhạy nắm bắt cơ hội, có gu tận hưởng cuộc sống tinh tế và thích những không gian tiếp khách chỉn chu.',
        en: 'Warm, articulate, and attuned to finer living, you connect effortlessly with people and appreciate spaces crafted for gracious hospitality.',
        zh: '你谈吐优雅、亲和力出众，敏锐捕捉机遇，懂得欣赏精致生活与待客之道。',
        ko: '자연스러운 친화력과 세련된 감각을 지녀 사람들과 쉽게 어우러지며 품격 있는 라이프스타일을 즐깁니다.',
        ja: '洗練された会話力と豊かなセンスを備え、人をもてなす美しい空間と上質な時間を愛します。',
        de: 'Gewinnend, wach und genussorientiert — Sie verbinden Menschen mühelos und schätzen gepflegte Gastfreundschaft.',
      },
    },
    female: {
      archetype: {
        vi: 'Duyên Dáng & Ấm Áp',
        en: 'Radiant & Charming Harmonizer',
        zh: '明媚灵动 · 优雅亲和',
        ko: '사랑스럽고 세련된 무드메이커',
        ja: '華やかで親しみやすい美的感性',
        de: 'Anmutig & Herzlich',
      },
      traits: {
        vi: ['Duyên dáng', 'Tinh ý', 'Kết nối tốt'],
        en: ['Charming', 'Observant', 'Warm-Hearted'],
        zh: ['优雅灵动', '善解人意', '亲和力强'],
        ko: ['우아한 매력', '눈치 빠름', '따뜻함'],
        ja: ['華やか', '気配り', '親和力'],
        de: ['Anmutig', 'Aufmerksam', 'Herzlich'],
      },
      core: {
        vi: 'Bạn mang năng lượng dễ mến, tinh ý trong giao tiếp, yêu thích sự tinh tế giàu cảm xúc và luôn khiến không gian sống trở nên ấm áp.',
        en: 'Naturally charming and perceptive, you have a gift for warmth and beauty, making everyone around you feel effortlessly at ease.',
        zh: '你自带亲和魅力与灵动美感，细腻体贴，总能让家的氛围变得明亮而温馨。',
        ko: '부드러운 매력과 감각적인 시선으로 주변을 환하게 밝히며, 머물고 싶은 따뜻한 집을 만듭니다.',
        ja: '柔らかな華やかさと細やかな感性で、自然と人が集まる明るく心地よい空間を育みます。',
        de: 'Mit natürlichem Charme und feinem Gespür schaffen Sie überall eine helle, einladende Atmosphäre.',
      },
    },
  },
  8: {
    male: {
      archetype: {
        vi: 'Vững Chãi & Trầm Ổn',
        en: 'Steadfast & Disciplined Architect',
        zh: '沉稳如山 · 笃定自律',
        ko: '묵직하고 신뢰감 있는 원칙가',
        ja: '泰然自若・揺るぎない堅実派',
        de: 'Standhaft & Diszipliniert',
      },
      traits: {
        vi: ['Vững vàng', 'Kỷ luật', 'Bền bỉ'],
        en: ['Steadfast', 'Disciplined', 'Resilient'],
        zh: ['稳重如山', '自律务实', '持之以恒'],
        ko: ['단단함', '자기관리', '꾸준함'],
        ja: ['堅実', '規律正しい', '粘り強い'],
        de: ['Beständig', 'Diszipliniert', 'Belastbar'],
      },
      core: {
        vi: 'Bạn trầm ổn, nói ít làm nhiều, trọng giá trị thực chất và sự bền vững; càng trước áp lực lớn càng giữ được cái đầu lạnh.',
        en: 'Composed, disciplined, and deeply grounded, you prefer substance over show and stay remarkably calm when big decisions matter most.',
        zh: '你沉稳笃定、少说多做，看重真实质感与长久价值，越是关键时刻越能冷静掌舵。',
        ko: '말보다 행동으로 신뢰를 보여주며, 유행보다 본질적인 가치와 흔들리지 않는 안정감을 중시합니다.',
        ja: '落ち着いた佇まいと揺るぎない誠実さを持ち、表面的な派手さより本質的な価値を貫くタイプです。',
        de: 'Ruhig, diszipliniert und substanzorientiert — Sie bewahren auch unter Druck klare Übersicht.',
      },
    },
    female: {
      archetype: {
        vi: 'Điềm Tĩnh & Chân Thành',
        en: 'Serene & Grounded Minimalist',
        zh: '端庄静雅 · 笃定真诚',
        ko: '차분하고 진정성 있는 실속파',
        ja: '静謐で誠実な本質派',
        de: 'Gelassen & Authentisch',
      },
      traits: {
        vi: ['Điềm tĩnh', 'Chân thành', 'Trọng riêng tư'],
        en: ['Serene', 'Authentic', 'Self-Contained'],
        zh: ['沉静优雅', '真诚务实', '注重私密'],
        ko: ['차분함', '진정성', '안정 추구'],
        ja: ['穏やか', '誠実', 'プライベート重視'],
        de: ['Gelassen', 'Authentisch', 'Ruhebewusst'],
      },
      core: {
        vi: 'Bạn sống điềm đạm, chân thành, có chính kiến rõ ràng; trân trọng sự riêng tư, trật tự và những giá trị bền lâu theo năm tháng.',
        en: 'Calm, sincere, and quietly self-assured, you treasure peaceful privacy, clear boundaries, and timeless quality over fleeting trends.',
        zh: '你从容淡定、真诚有主见，珍视私密宁静的生活节奏与历久弥新的品质。',
        ko: '차분하고 진솔한 태도로 자신만의 중심을 지키며, 고요한 휴식과 오래가는 품격을 소중히 여깁니다.',
        ja: '穏やかで誠実な芯を持ち、静かなプライベート空間と時を経ても美しい本質的な価値を愛します。',
        de: 'Ruhig, echt und klar in Ihren Werten — Sie schätzen geschützte Privatsphäre und zeitlose Beständigkeit.',
      },
    },
  },
  9: {
    male: {
      archetype: {
        vi: 'Sắc Sảo & Giàu Tầm Nhìn',
        en: 'Bright & Creative Visionary',
        zh: '锐意明亮 · 富有远见',
        ko: '열정적이고 안목 높은 비저너리',
        ja: '情熱と先見性あふれる表現者',
        de: 'Inspirierend & Visionär',
      },
      traits: {
        vi: ['Tầm nhìn', 'Nhiệt tâm', 'Nhạy xu hướng'],
        en: ['Visionary', 'Passionate', 'Trend-Aware'],
        zh: ['眼光独到', '热情洋溢', '富有创意'],
        ko: ['비전', '열정', '감각적 안목'],
        ja: ['先見性', '情熱', 'クリエイティブ'],
        de: ['Visionär', 'Leidenschaftlich', 'Stilprägend'],
      },
      core: {
        vi: 'Bạn nổi bật với sự tự tin, nhạy bén thẩm mỹ, giàu ý tưởng sáng tạo và luôn mong muốn không gian sống thể hiện rõ cá tính riêng.',
        en: 'Expressive, perceptive, and forward-looking, you spot beauty and opportunity quickly and love architecture with unmistakable character.',
        zh: '你自信明朗、创意充沛，对美学与趋势极为敏锐，偏爱富有建筑张力与个性表达的空间。',
        ko: '분명한 개성과 뛰어난 미적 안목을 갖추어, 빛과 디자인의 완성도가 돋보이는 공간을 선호합니다.',
        ja: '鮮やかな発想力と確かな審美眼を持ち、光と個性が際立つ美しい建築空間に惹かれます。',
        de: 'Ausdrucksstark, kreativ und zukunftsorientiert — Sie lieben Räume mit Licht, Klarheit und Charakter.',
      },
    },
    female: {
      archetype: {
        vi: 'Rạng Rỡ & Giàu Cảm Hứng',
        en: 'Luminous & Artistic Muse',
        zh: '明艳优雅 · 灵气充沛',
        ko: '화사하고 예술적인 감성가',
        ja: '華やかで芸術的感性の持ち主',
        de: 'Strahlend & Kreativ',
      },
      traits: {
        vi: ['Rạng rỡ', 'Gu nghệ thuật', 'Ấm áp'],
        en: ['Luminous', 'Artistic', 'Expressive'],
        zh: ['明媚动人', '艺术感强', '热情温暖'],
        ko: ['화사함', '예술적 감각', '따뜻한 열정'],
        ja: ['華やか', '芸術的センス', '情熱的'],
        de: ['Strahlend', 'Künstlerisch', 'Warm'],
      },
      core: {
        vi: 'Bạn thông minh, giàu cảm xúc nghệ thuật, ấm áp và có sức hút tự nhiên; luôn muốn tổ ấm tràn ngập ánh sáng đẹp và chiều sâu cảm xúc.',
        en: 'Bright, perceptive, and artistically attuned, you radiate natural warmth and seek sunlit spaces rich with emotion and curated artistry.',
        zh: '你聪慧灵动、极具艺术感知力，自带温暖光芒，向往充满自然光影与美感层次的居所。',
        ko: '밝고 지적인 매력과 풍부한 예술적 감성을 지녀, 빛과 온기가 살아있는 감각적인 집을 추구합니다.',
        ja: '知的で華やかな魅力と豊かな芸術的感性を持ち、美しい光と心地よい温度感に満ちた住まいを好みます。',
        de: 'Intelligent, warm und kunstbewusst — Sie fühlen sich in lichtdurchfluteten, ausdrucksvollen Räumen zu Hause.',
      },
    },
  },
}

const LIFE_PATH_META = {
  1: {
    keyword: { vi: 'Tiên phong', en: 'Pioneer', zh: '开拓进取', ko: '개척자', ja: '開拓精神', de: 'Pionier' },
    insight: {
      vi: 'Ngày sinh mang năng lượng Số 1 — độc lập, quyết đoán, thích chủ động định hình dấu ấn riêng.',
      en: 'Your birth date carries Number 1 energy — self-reliant, decisive, and drawn to original personal expression.',
      zh: '出生日期蕴含 1 号能量 — 独立果断，擅长自主定义专属生活印记。',
      ko: '생년월일 주수 1의 기운 — 독립적이고 주도적으로 나만의 기준을 세웁니다.',
      ja: '誕生数1のエネルギー — 自立心が強く、自分らしい個性を主体的に形にします。',
      de: 'Lebenszahl 1 — eigenständig, zielstrebig und mit klarem Sinn für Individualität.',
    },
  },
  2: {
    keyword: { vi: 'Hòa hợp', en: 'Harmonizer', zh: '温和协调', ko: '조화·배려', ja: '調和力', de: 'Harmonie' },
    insight: {
      vi: 'Ngày sinh mang năng lượng Số 2 — tinh tế, giàu thấu cảm và rất giỏi gắn kết cảm xúc trong gia đình.',
      en: 'Your birth date carries Number 2 energy — empathetic, cooperative, and attuned to emotional harmony at home.',
      zh: '出生日期蕴含 2 号能量 — 温柔共情，善于凝聚家庭成员间的情感默契。',
      ko: '생년월일 주수 2의 기운 — 섬세한 배려와 공감으로 관계의 균형을 지켜냅니다.',
      ja: '誕生数2のエネルギー — 高い共感力と気配りで、家族の穏やかな絆を育みます。',
      de: 'Lebenszahl 2 — einfühlsam, verbindend und stark auf familiäre Balance bedacht.',
    },
  },
  3: {
    keyword: { vi: 'Sáng tạo', en: 'Creative', zh: '灵动创意', ko: '창의·표현', ja: '創造性', de: 'Kreativ' },
    insight: {
      vi: 'Ngày sinh mang năng lượng Số 3 — giàu cảm hứng thẩm mỹ, hoạt ngôn và yêu đời, thích không gian có điểm nhấn nghệ thuật.',
      en: 'Your birth date carries Number 3 energy — expressive, optimistic, and inspired by artistic rhythm and lively conversation.',
      zh: '出生日期蕴含 3 号能量 — 表达力强、乐观富有创意，偏爱灵动有艺术气息的环境。',
      ko: '생년월일 주수 3의 기운 — 표현력과 창의성이 풍부하며 생기 넘치는 공간을 즐깁니다.',
      ja: '誕生数3のエネルギー — 豊かな表現力と明るい感性を持ち、アート性ある空間を好みます。',
      de: 'Lebenszahl 3 — ausdrucksstark, lebensfroh und inspiriert von Kunst & Kommunikation.',
    },
  },
  4: {
    keyword: { vi: 'Vững chắc', en: 'Builder', zh: '严谨筑基', ko: '체계·견고', ja: '堅実構築', de: 'Strukturiert' },
    insight: {
      vi: 'Ngày sinh mang năng lượng Số 4 — thực tế, tỉ mỉ, đề cao kết cấu chuẩn chỉnh và công năng bền vững theo thời gian.',
      en: 'Your birth date carries Number 4 energy — methodical, thorough, and deeply appreciative of structural craft and long-term function.',
      zh: '出生日期蕴含 4 号能量 — 务实严谨，看重建筑结构质感与经久耐用的功能规划。',
      ko: '생년월일 주수 4의 기운 — 치밀하고 실용적이며 탄탄한 완성도와 실용성을 중시합니다.',
      ja: '誕生数4のエネルギー — 丁寧で実直、確かな構造美と長く使える機能性を重んじます。',
      de: 'Lebenszahl 4 — präzise, verlässlich und begeistert von solider Handwerkskunst.',
    },
  },
  5: {
    keyword: { vi: 'Phóng khoáng', en: 'Free-Spirited', zh: '自由通透', ko: '자유·유연', ja: '自由闊達', de: 'Weltoffen' },
    insight: {
      vi: 'Ngày sinh mang năng lượng Số 5 — linh hoạt, yêu tự do trải nghiệm và rất hợp không gian mở, thông thoáng nhiều ánh sáng.',
      en: 'Your birth date carries Number 5 energy — curious, versatile, and energized by open-plan flow and abundant natural light.',
      zh: '出生日期蕴含 5 号能量 — 灵活洒脱、热爱探索，极度契合通透开阔的流动性空间。',
      ko: '생년월일 주수 5의 기운 — 변화와 경험을 즐기며 개방감 있고 시원한 동선을 선호합니다.',
      ja: '誕生数5のエネルギー — 柔軟で好奇心旺盛、開放的で風通しの良い空間で力が発揮されます。',
      de: 'Lebenszahl 5 — neugierig, flexibel und begeistert von offenen, lichtdurchfluteten Grundrissen.',
    },
  },
  6: {
    keyword: { vi: 'Trọng tổ ấm', en: 'Sanctuary-Maker', zh: '恋家雅致', ko: '따뜻한 안식처', ja: '家庭美意識', de: 'Heimatverbunden' },
    insight: {
      vi: 'Ngày sinh mang năng lượng Số 6 — giàu trách nhiệm, gu thẩm mỹ ấm áp và luôn xem tổ ấm là trung tâm hạnh phúc.',
      en: 'Your birth date carries Number 6 energy — nurturing, aesthetically refined, and deeply devoted to creating a warm family sanctuary.',
      zh: '出生日期蕴含 6 号能量 — 责任感强且注重美学细节，视温馨家园为幸福核心。',
      ko: '생년월일 주수 6의 기운 — 가족에 대한 애정과 심미안이 깊어 안락한 보금자리를 중시합니다.',
      ja: '誕生数6のエネルギー — 愛情深く美意識に優れ、家族が安らぐ美しい住まいを大切にします。',
      de: 'Lebenszahl 6 — herzlich, qualitätsbewusst und mit großer Liebe für ein geborgenes Zuhause.',
    },
  },
  7: {
    keyword: { vi: 'Chiều sâu', en: 'Deep Thinker', zh: '静思致远', ko: '깊은 사색', ja: '探究心', de: 'Tiefsinnig' },
    insight: {
      vi: 'Ngày sinh mang năng lượng Số 7 — ham học hỏi, tư duy phân tích sắc bén và rất cần một góc tĩnh tại riêng tư để tái tạo năng lượng.',
      en: 'Your birth date carries Number 7 energy — analytical, contemplative, and restored by quiet private corners with serene proportion.',
      zh: '出生日期蕴含 7 号能量 — 善于独立思考，珍视安静私密的书房或沉思角落来恢复能量。',
      ko: '생년월일 주수 7의 기운 — 분석적이고 사색적이며, 고요한 개인 공간에서 큰 에너지를 얻습니다.',
      ja: '誕生数7のエネルギー — 知的好奇心と探究心が深く、静かに集中できる自分だけの空間を好みます。',
      de: 'Lebenszahl 7 — analytisch, tiefgründig und kraftschöpfend in ruhigen Rückzugsbereichen.',
    },
  },
  8: {
    keyword: { vi: 'Thành đạt', en: 'Executive', zh: '格局成就', ko: '성취·카리스마', ja: '実行力', de: 'Erfolgsorientiert' },
    insight: {
      vi: 'Ngày sinh mang năng lượng Số 8 — tư duy chiến lược, quản trị tài chính tốt và hướng đến phong thái sang trọng, đẳng cấp rõ nét.',
      en: 'Your birth date carries Number 8 energy — strategic, resourceful, and drawn to poised luxury with unmistakable executive presence.',
      zh: '出生日期蕴含 8 号能量 — 富有战略眼光与掌控力，偏爱沉稳大气、彰显格局的高级质感。',
      ko: '생년월일 주수 8의 기운 — 전략적 판단력과 성취욕이 강해 품격 있고 안정된 공간을 추구합니다.',
      ja: '誕生数8のエネルギー — 戦略的思考と実現力を備え、格調高く洗練された空間に調和します。',
      de: 'Lebenszahl 8 — strategisch, souverän und mit Sinn für repräsentative, wertbeständige Architektur.',
    },
  },
  9: {
    keyword: { vi: 'Nhân văn', en: 'Broad-Hearted', zh: '博雅包容', ko: '포용·이상', ja: '寛容・理想', de: 'Weitblickend' },
    insight: {
      vi: 'Ngày sinh mang năng lượng Số 9 — rộng lượng, giàu lý tưởng nhân văn, yêu nét đẹp vượt thời gian và sự kết nối với thiên nhiên.',
      en: 'Your birth date carries Number 9 energy — generous, idealistic, and drawn to timeless beauty and soulful connection with nature.',
      zh: '出生日期蕴含 9 号能量 — 心胸宽广、富有审美情怀，向往历久弥新且贴近自然的雅致生活。',
      ko: '생년월일 주수 9의 기운 — 너그러운 시야와 예술적 감수성으로 자연과 어우러진 여유로운 집을 지향합니다.',
      ja: '誕生数9のエネルギー — 広い視野と優しい感性を持ち、時代を超えた普遍的な美しさに惹かれます。',
      de: 'Lebenszahl 9 — großzügig, idealistisch und angezogen von zeitloser, naturnaher Ästhetik.',
    },
  },
  11: {
    keyword: { vi: 'Trực giác bậc thầy', en: 'Master Intuition', zh: '大师直觉', ko: '마스터 직관', ja: '高い直感力', de: 'Meister-Intuition' },
    insight: {
      vi: 'Ngày sinh mang Con số Master 11 — trực giác tinh nhạy, cảm thụ ánh sáng và nghệ thuật vượt trội, dễ truyền cảm hứng cho người xung quanh.',
      en: 'Your birth date carries Master Number 11 — heightened intuition, refined artistic sensitivity, and quiet inspirational presence.',
      zh: '出生日期蕴含大师数 11 — 直觉非凡、对光影艺术极为敏感，自带启发他人的雅致气场。',
      ko: '마스터 넘버 11 — 뛰어난 직관과 섬세한 예술 감각을 지녀 빛과 분위기가 살아있는 공간과 잘 맞습니다.',
      ja: 'マスターナンバー11 — 研ぎ澄まされた直感と美的感性を持ち、光の陰影が美しい空間に共鳴します。',
      de: 'Meisterzahl 11 — außergewöhnliche Intuition und feines Gespür für Licht, Kunst und Atmosphäre.',
    },
  },
  22: {
    keyword: { vi: 'Kiến tạo lớn', en: 'Master Builder', zh: '大格局建造者', ko: '마스터 빌더', ja: '大成の構築者', de: 'Meister-Erbauer' },
    insight: {
      vi: 'Ngày sinh mang Con số Master 22 — kết hợp hoàn hảo giữa tầm nhìn lớn và năng lực hiện thực hóa những công trình bền vững giá trị cao.',
      en: 'Your birth date carries Master Number 22 — uniting grand vision with practical mastery to build enduring legacies.',
      zh: '出生日期蕴含大师数 22 — 兼具宏大远见与落地执行力，偏爱传世级建筑品质与严谨比例。',
      ko: '마스터 넘버 22 — 큰 비전과 실행력을 겸비해 오래 남을 완성도 높은 건축·공간 가치를 중시합니다.',
      ja: 'マスターナンバー22 — 大きな構想力と確かな実現力を兼ね備え、永く価値が残る住まいを志向します。',
      de: 'Meisterzahl 22 — vereint große Visionen mit praktischer Meisterschaft für dauerhafte Werte.',
    },
  },
  33: {
    keyword: { vi: 'Lan tỏa ấm áp', en: 'Master Harmonizer', zh: '温暖凝聚力', ko: '마스터 조화', ja: '深い包容力', de: 'Meister-Harmonie' },
    insight: {
      vi: 'Ngày sinh mang Con số Master 33 — trái tim ấm áp, giàu lòng vị tha và năng lực biến tổ ấm thành nơi chữa lành cho cả gia đình.',
      en: 'Your birth date carries Master Number 33 — deeply compassionate and uplifting, turning the home into a restorative haven for everyone.',
      zh: '出生日期蕴含大师数 33 — 温和宽厚、极具感染力，擅长将家打造成治愈身心的温暖港湾。',
      ko: '마스터 넘버 33 — 깊은 배려와 따뜻한 에너지로 가족 모두가 치유받는 안식처를 만들어 냅니다.',
      ja: 'マスターナンバー33 — 深い愛情と包容力で、家族全員が心から安らげる癒やしの住まいを築きます。',
      de: 'Meisterzahl 33 — außergewöhnliche Wärme und Ausstrahlungskraft für ein harmonisches Familienrefugium.',
    },
  },
}

const SEASON_META = {
  spring: {
    label: { vi: 'Sinh mùa Xuân', en: 'Spring-Born', zh: '生于春季', ko: '봄 출생', ja: '春生まれ', de: 'Frühlingsgeboren' },
    nuance: {
      vi: 'Khí tiết mùa Xuân tiếp thêm nét tươi mới, cởi mở và giàu sinh khí sáng tạo.',
      en: 'Spring solar energy adds fresh optimism, openness, and lively creative vitality.',
      zh: '春季生机赋予你明朗开放的心境与源源不断的创造活力。',
      ko: '봄의 생동감이 더해져 열린 감각과 신선한 에너지를 발휘합니다.',
      ja: '春の陽気が加わり、瑞々しい感性と前向きな創造力が引き立ちます。',
      de: 'Die Frühlingsenergie verleiht Ihnen frische Offenheit und lebendige Kreativität.',
    },
  },
  summer: {
    label: { vi: 'Sinh mùa Hạ', en: 'Summer-Born', zh: '生于夏季', ko: '여름 출생', ja: '夏生まれ', de: 'Sommergeburt' },
    nuance: {
      vi: 'Khí tiết mùa Hạ mang đến sự nhiệt tâm, rạng rỡ và sức lan tỏa tích cực trong giao tiếp.',
      en: 'Summer solar energy amplifies warmth, charisma, and generous momentum.',
      zh: '夏季阳光赋予你热情爽朗的感染力与干脆利落的表达魅力。',
      ko: '여름의 열기가 더해져 따뜻하고 시원시원한 추진력과 존재감을 보여줍니다.',
      ja: '夏の光が加わり、温かな華やかさと人を惹きつける推進力が生まれます。',
      de: 'Die Sommerenergie schenkt Ihnen Ausstrahlung, Wärme und natürliche Tatkraft.',
    },
  },
  autumn: {
    label: { vi: 'Sinh mùa Thu', en: 'Autumn-Born', zh: '生于秋季', ko: '가을 출생', ja: '秋生まれ', de: 'Herbstgeboren' },
    nuance: {
      vi: 'Khí tiết mùa Thu bồi đắp sự tinh lọc, chuẩn mực thẩm mỹ cao và phong thái sâu lắng.',
      en: 'Autumn solar energy refines your discernment, poise, and love for crisp visual harmony.',
      zh: '秋季清气涵养出你精致考究的审美品味与沉静克制的优雅格调。',
      ko: '가을의 정제된 기운이 더해져 세련된 안목과 깊이 있는 균형감을 갖춥니다.',
      ja: '秋の澄んだ気が加わり、研ぎ澄まされた美意識と落ち着いた品格が際立ちます。',
      de: 'Die Herbstenergie schärft Ihren Sinn für Klarheit, Raffinesse und ruhige Eleganz.',
    },
  },
  winter: {
    label: { vi: 'Sinh mùa Đông', en: 'Winter-Born', zh: '生于冬季', ko: '겨울 출생', ja: '冬生まれ', de: 'Wintergeboren' },
    nuance: {
      vi: 'Khí tiết mùa Đông tạo nội lực trầm tĩnh, tư duy sâu xa và bản lĩnh bền bỉ đáng nể.',
      en: 'Winter solar energy deepens your calm inner resilience, focus, and thoughtful composure.',
      zh: '冬季内敛之气铸就你沉静深厚的心力、专注力与持久的定力。',
      ko: '겨울의 고요한 내공이 더해져 흔들리지 않는 집중력과 깊은 사려를 보여줍니다.',
      ja: '冬の静謐な気が加わり、深い内省力と揺るぎない芯の強さが宿ります。',
      de: 'Die Winterenergie stärkt Ihre innere Ruhe, Konzentration und beständige Stärke.',
    },
  },
}

const ELEMENT_LIVING_STYLE = {
  kim: {
    livingStyle: {
      vi: 'Chuộng không gian mạch lạc, đường nét sắc gọn, vật liệu đá sáng – đồng xước champagne và ánh sáng trong trẻo tôn vẻ sang trọng tĩnh tại.',
      en: 'Drawn to crisp architectural lines, veined light stone, brushed champagne metal, and clear lighting that radiates quiet luxury.',
      zh: '偏爱线条利落、石材与香槟金属交织的现代轻奢质感，简洁却极具高级秩序感。',
      ko: '정제된 직선 구조와 밝은 석재, 샴페인 메탈이 어우러진 모던 콰이어트 럭셔리 공간과 잘 맞습니다.',
      ja: '端正なラインと明るい石材、シャンパンゴールドの金物が調和する洗練された静謐空間が似合います。',
      de: 'Sie lieben klare Linien, hellen Naturstein, gebürstetes Champagner-Messing und zeitlose Ruhe.',
    },
  },
  moc: {
    livingStyle: {
      vi: 'Yêu không gian mở giàu nắng gió tự nhiên, gỗ sồi/óc chó ấm áp, vải linen mộc và điểm nhấn cây xanh kết nối thiên nhiên.',
      en: 'Thrives in airy open-plan rooms layered with natural walnut/oak timber, raw linen, daylight, and lush architectural greenery.',
      zh: '钟情采光通透的开阔空间，原木、亚麻织物与室内绿植能让你每天身心舒展。',
      ko: '풍부한 자연 채광과 원목·리넨·실내 식재가 어우러진 여유롭고 생기 있는 공간에서 최고의 만족감을 느낍니다.',
      ja: '自然光あふれる開放的な間取りに、無垢材やリネン、観葉植物が調和する心地よい住まいが最適です。',
      de: 'Offene, tageslichtreiche Räume mit Naturholz, Leinen und lebendigem Grün geben Ihnen täglich neue Kraft.',
    },
  },
  thuy: {
    livingStyle: {
      vi: 'Hợp không gian có chiều sâu ánh sáng gián tiếp, đường cong mềm mại, kính sọc – đá vân mây và góc riêng yên tĩnh tái tạo tư duy.',
      en: 'Resonates with soft indirect cove lighting, sculptural curves, fluted glass, veined marble, and a tranquil retreat for deep focus.',
      zh: '契合柔和间接灯光、流畅弧线木作与长虹玻璃的静谧层次，需要一方安静的私享角落。',
      ko: '은은한 간접 조명과 부드러운 곡선, 플루티드 글래스가 어우러진 차분하고 깊이 있는 공간과 잘 어울립니다.',
      ja: '柔らかな間接照明と曲線ディテール、大理石やガラスの透明感ある静かな空間で感性が冴えます。',
      de: 'Indirektes Licht, sanfte Rundungen, feines Glas und ein ruhiger Rückzugsort fördern Ihre innere Balance.',
    },
  },
  hoa: {
    livingStyle: {
      vi: 'Ưa không gian ấm áp giàu điểm nhấn nghệ thuật, gỗ trầm – ánh đèn vàng 3000K và phòng khách sinh hoạt chung đầy sức sống.',
      en: 'Energized by warm architectural lighting (3000K), smoked timber, artistic focal walls, and a welcoming social heart of the home.',
      zh: '偏爱 3000K 暖色灯光、烟熏木纹与艺术焦点墙，注重客厅与餐厨区温暖有活力的互动感。',
      ko: '3000K 온백색 조명과 따뜻한 우드·아트 포인트가 살아있고 가족이 모이는 활기찬 거실을 선호합니다.',
      ja: '3000Kの暖色照明と深みある木目、アートが映える温かく華やかなリビング空間に心地よさを感じます。',
      de: 'Warmes 3000K-Licht, edles Holz, künstlerische Akzente und ein lebendiger Wohnmittelpunkt liegen Ihnen besonders.',
    },
  },
  tho: {
    livingStyle: {
      vi: 'Trân trọng cảm giác vững chãi, bảng màu kem – xám – nâu đà ấm áp, đá travertine tự nhiên và bố cục công năng tiện nghi lâu dài.',
      en: 'Values grounded warmth: limestone cream, warm taupe, natural travertine stone, and timeless ergonomic layouts built for decades.',
      zh: '钟爱沉稳温润的米灰与暖驼色系、天然洞石肌理，以及经久舒适、动线从容的经典布局。',
      ko: '라임스톤 크림과 웜 토프·트래버틴 석재가 주는 안정감과 오래도록 편안한 실용적 동선을 중시합니다.',
      ja: 'ライムストーンやトープの温かな色調、天然トラバーチン石の重厚感と安心感ある間取りが最も馴染みます。',
      de: 'Erdige Wärme aus Travertin, Kalkstein-Creme und warmem Taupe mit langlebiger, durchdachter Raumaufteilung.',
    },
  },
}

/**
 * Builds a complete, authentic personal character & living-style profile
 * driven by Day, Month, Year of birth + Gender + Kua + Five-Element Nạp Âm.
 */
export function buildPersonalityProfile({ birthDay, birthMonth, birthYear, gender, kua, elementKey, lang = 'vi' }) {
  const isMale = gender !== 'female'
  const gKey = isMale ? 'male' : 'female'
  const kuaBlock = (KUA_GENDER_PERSONALITY[kua] || KUA_GENDER_PERSONALITY[8])[gKey]

  const lifePath = calculateLifePathNumber(birthDay, birthMonth, birthYear)
  const lpMeta = LIFE_PATH_META[lifePath] || LIFE_PATH_META[1]

  const seasonKey = resolveBirthSeason(birthDay, birthMonth)
  const seasonMeta = SEASON_META[seasonKey] || SEASON_META.spring

  const livingMeta = ELEMENT_LIVING_STYLE[elementKey] || ELEMENT_LIVING_STYLE.tho

  const baseTraits = pickList(kuaBlock.traits, lang)
  const lpKeyword = pick(lpMeta.keyword, lang)
  const traits = [...baseTraits]
  if (lpKeyword && !traits.includes(lpKeyword)) traits.push(lpKeyword)

  const lifePathLabel = pick(
    {
      vi: `Số ${lifePath}`,
      en: `No. ${lifePath}`,
      zh: `生命数 ${lifePath}`,
      ko: `주수 ${lifePath}`,
      ja: `誕生数 ${lifePath}`,
      de: `Zahl ${lifePath}`,
    },
    lang,
  )

  return {
    archetype: pick(kuaBlock.archetype, lang),
    traits: traits.slice(0, 4),
    summary: `${pick(kuaBlock.core, lang)} ${pick(lpMeta.insight, lang)}`,
    seasonKey,
    seasonLabel: pick(seasonMeta.label, lang),
    seasonNuance: pick(seasonMeta.nuance, lang),
    lifePath,
    lifePathLabel,
    livingStyle: pick(livingMeta.livingStyle, lang),
  }
}

/**
 * Summarizes how two partners' personalities complement each other in daily home life.
 */
export function buildCouplePersonalitySynergy(p1, p2, elementRelation, sameGroup, lang = 'vi') {
  const a1 = p1?.personality?.archetype || ''
  const a2 = p2?.personality?.archetype || ''
  const sameArchetype = a1 && a1 === a2

  if (sameArchetype || (elementRelation === 'same' && sameGroup)) {
    return pick(
      {
        vi: `Cả hai đồng điệu mạnh về nhịp sống và gu thẩm mỹ (${a1}) — rất dễ thống nhất concept nội thất liền mạch, chỉ cần thêm điểm nhấn chất liệu tương phản nhẹ để không gian giàu cảm xúc hơn.`,
        en: `Both partners share remarkably aligned rhythm and taste (${a1}) — making a cohesive interior concept effortless; add subtle contrasting textures to keep rooms expressive.`,
        zh: `双方生活节奏与审美高度同频（${a1}）— 极易达成统一和谐的室内风格，适当融入对比材质更能提升空间层次。`,
        ko: `두 분의 성향과 미적 리듬이 매우 잘 통합니다(${a1}). 통일감 있는 인테리어 콘셉트에 은은한 소재 대비를 더하면 완성도가 극대화됩니다.`,
        ja: `お二人の感性と暮らしのリズムがよく響き合います（${a1}）。統一感のある内装に異なる素材感を添えると一層豊かになります。`,
        de: `Beide Partner teilen einen sehr ähnlichen Lebens- und Stilrhythmus (${a1}) — ideale Basis für ein stimmiges Wohnkonzept mit feinen Materialakzenten.`,
      },
      lang,
    )
  }

  if (elementRelation === 'generating') {
    return pick(
      {
        vi: `Khí chất "${a1}" của Người 1 tương sinh hài hòa với nét "${a2}" của Người 2 — hai tính cách nâng đỡ nhau tự nhiên, rất hợp tổ ấm kết hợp không gian sinh hoạt chung ấm cúng cùng góc thư giãn tinh tế.`,
        en: `Partner 1's "${a1}" energy naturally nourishes Partner 2's "${a2}" spirit — an effortless balance suited to a warm shared living core paired with serene personal nooks.`,
        zh: `第一位“${a1}”的气质与第二位“${a2}”自然相生互补 — 非常契合以温馨公共客厅为核心、兼顾静谧私享空间的居住格局。`,
        ko: `1인의 '${a1}' 기질과 2인의 '${a2}' 성향이 자연스럽게 상생합니다. 따뜻한 공용 거실과 각자의 휴식 코너를 함께 구성하면 이상적입니다.`,
        ja: `1人目の「${a1}」と2人目の「${a2}」が自然に支え合う相性です。温かな共有リビングと穏やかな個の空間を両立させると理想的です。`,
        de: `Die Energie von Person 1 („${a1}“) stärkt Person 2 („${a2}“) ganz natürlich — perfekt für einen warmen Wohnbereich mit ruhigen Rückzugszonen.`,
      },
      lang,
    )
  }

  if (elementRelation === 'clashing') {
    return pick(
      {
        vi: `Sự giao thoa giữa "${a1}" và "${a2}" tạo lực bổ trợ thú vị: một người giữ nhịp lý trí – vững vàng, người kia mang lại sự linh hoạt – cảm xúc. Bố trí thêm góc làm việc/thư giãn riêng cho từng người sẽ giúp gia đạo luôn nhẹ nhàng, gắn kết.`,
        en: `Pairing "${a1}" with "${a2}" creates compelling balance: one anchors structure while the other brings fresh perspective. Dedicated personal work or reading corners keep everyday home life effortlessly harmonious.`,
        zh: `“${a1}”与“${a2}”形成极具吸引力的互补张力：一方稳固理性，一方灵动感性。为双方各保留一处专属书桌或放松角落，居家相处更显从容融洽。`,
        ko: `'${a1}'와 '${a2}'의 조합은 이성과 감성, 안정과 활력이 서로를 채워주는 매력적인 균형입니다. 각자의 취향 공간과 공용 중화 컬러를 배치하면 더욱 편안해집니다.`,
        ja: `「${a1}」と「${a2}」は互いの長所を引き立て合う好バランスです。共有空間に調和のトーンを取り入れ、各自の書斎・リラックスコーナーを設けると心地よく暮らせます。`,
        de: `„${a1}“ und „${a2}“ ergänzen sich reizvoll zwischen Struktur und Gefühl. Eigene Rückzugsecken und eine verbindende Materialpalette sorgen für mühelose Harmonie.`,
      },
      lang,
    )
  }

  return pick(
    {
      vi: `Nét "${a1}" kết hợp cùng "${a2}" tạo sự cân bằng dễ chịu giữa công năng và cảm xúc — rất hợp thiết kế nội thất tinh giản, giàu ánh sáng tự nhiên và vật liệu ấm cúng.`,
      en: `Blending "${a1}" with "${a2}" brings comfortable balance between function and warmth — ideally expressed through timeless, sunlit interiors with tactile natural finishes.`,
      zh: `“${a1}”与“${a2}”融合出理性与温度兼备的生活气息 — 非常适合自然采光充沛、材质温润耐看的现代雅奢居所。`,
      ko: `'${a1}'와 '${a2}'의 조화로 실용성과 감성이 균형을 이룹니다. 자연광과 따뜻한 천연 마감재 중심의 공간 설계와 잘 맞습니다.`,
      ja: `「${a1}」と「${a2}」が心地よく調和し、機能性と温もりのバランスに優れた自然光豊かな住まいと好相性です。`,
      de: `Die Verbindung aus „${a1}“ und „${a2}“ schafft ein angenehmes Gleichgewicht aus Funktion und Wärme — ideal für helle, zeitlose Naturmaterialien.`,
    },
    lang,
  )
}
