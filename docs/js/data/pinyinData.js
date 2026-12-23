// Comprehensive Pinyin, 4 Tones, Tone Sandhi, 20 Tone Pairs, and Sound Contrast Drills for Thai Learners

export const PINYIN_INITIAL_GROUPS = [
  {
    id: 'labials',
    title: 'กลุ่มริมฝีปาก (b, p, m, f)',
    tip: 'ข้อควรระวังสำหรับคนไทย: b ในภาษาจีนคือ "ป" (ไม่พ่นลม) ไม่ใช่ "บ" ส่วน p คือ "พ" (พ่นลมแรง)',
    items: [
      { sym: 'b', thai: 'ป (ไม่พ่นลม)', sample: '八', samplePinyin: 'bā', sampleMeaning: 'แปด (8)', speakWord: '爸爸', speakPinyin: 'bàba', speakMeaning: 'คุณพ่อ', note: 'เม้มปากแล้วปล่อยเบาๆ ไม่มีลมพุ่งออกมา' },
      { sym: 'p', thai: 'พ (พ่นลมแรง)', sample: '怕', samplePinyin: 'pà', sampleMeaning: 'กลัว', speakWord: '朋友', speakPinyin: 'péngyou', speakMeaning: 'เพื่อน', note: 'เอากระดาษวางหน้าปาก พูดแล้วกระดาษต้องขยับ' },
      { sym: 'm', thai: 'ม', sample: '妈', samplePinyin: 'mā', sampleMeaning: 'แม่', speakWord: '妈妈', speakPinyin: 'māma', speakMeaning: 'คุณแม่', note: 'ออกเสียงเหมือน ม.ม้า ภาษาไทย' },
      { sym: 'f', thai: 'ฟ', sample: '发', samplePinyin: 'fā', sampleMeaning: 'ส่ง / ออก', speakWord: '发货', speakPinyin: 'fāhuò', speakMeaning: 'ส่งสินค้า', note: 'ฟันบนแตะริมฝีปากล่างเบาๆ เหมือน ฟ.ฟัน' },
    ],
  },
  {
    id: 'alveolars',
    title: 'กลุ่มปลายลิ้นแตะปุ่มเหงือก (d, t, n, l)',
    tip: 'เหมือนกลุ่มแรกเลย: d คือ "ต" (ไม่พ่นลม) ไม่ใช่ "ด" และ t คือ "ท" (พ่นลมแรง)',
    items: [
      { sym: 'd', thai: 'ต (ไม่พ่นลม)', sample: '大', samplePinyin: 'dà', sampleMeaning: 'ใหญ่', speakWord: '大家', speakPinyin: 'dàjiā', speakMeaning: 'ทุกคน', note: 'ออกเสียงคล้าย ต.เต่า ไม่ใช่ ด.เด็ก' },
      { sym: 't', thai: 'ท (พ่นลมแรง)', sample: '他', samplePinyin: 'tā', sampleMeaning: 'เขา', speakWord: '泰国', speakPinyin: 'Tàiguó', speakMeaning: 'ประเทศไทย', note: 'พ่นลมชัดเจนเหมือน ท.ทหาร' },
      { sym: 'n', thai: 'น', sample: '你', samplePinyin: 'nǐ', sampleMeaning: 'คุณ', speakWord: '你好', speakPinyin: 'nǐhǎo', speakMeaning: 'สวัสดี', note: 'ออกเสียงเหมือน น.หนู' },
      { sym: 'l', thai: 'ล', sample: '来', samplePinyin: 'lái', sampleMeaning: 'มา', speakWord: '老师', speakPinyin: 'lǎoshī', speakMeaning: 'คุณครู', note: 'ออกเสียงเหมือน ล.ลิง' },
    ],
  },
  {
    id: 'velars',
    title: 'กลุ่มโคนลิ้น / ลำคอ (g, k, h)',
    tip: 'g คือ "ก" (ไม่พ่นลม), k คือ "ค" (พ่นลม), h คือ "ฮ" ที่มีเสียงเสียดสีเบาๆ ในคอ (คล้าย ข+ฮ)',
    items: [
      { sym: 'g', thai: 'ก (ไม่พ่นลม)', sample: '哥', samplePinyin: 'gē', sampleMeaning: 'พี่ชาย', speakWord: '高兴', speakPinyin: 'gāoxìng', speakMeaning: 'ดีใจ', note: 'คล้าย ก.ไก่ ไม่ใช่ ก้องแบบ g อังกฤษ' },
      { sym: 'k', thai: 'ค (พ่นลมแรง)', sample: '看', samplePinyin: 'kàn', sampleMeaning: 'ดู / มอง', speakWord: '可以', speakPinyin: 'kěyǐ', speakMeaning: 'ได้ / สามารถ', note: 'พ่นลมจากโคนลิ้นเหมือน ค.ควาย' },
      { sym: 'h', thai: 'ฮ/ข (มีลมเสียดคอ)', sample: '好', samplePinyin: 'hǎo', sampleMeaning: 'ดี', speakWord: '好吃', speakPinyin: 'hǎochī', speakMeaning: 'อร่อย', note: 'เหมือน ฮ.นกฮูก แต่ให้ลมเสียดเพดานอ่อนเบาๆ' },
    ],
  },
  {
    id: 'palatals',
    title: 'กลุ่มหน้าลิ้น — ใช้คู่กับ i และ ü เท่านั้น (j, q, x)',
    tip: 'เคล็ดลับ: กดปลายลิ้นไว้หลังฟันล่าง แล้วยกกลางลิ้นขึ้นหาเพดานปาก พร้อมฉีกยิ้มเล็กน้อย!',
    items: [
      { sym: 'j', thai: 'จ (ยิ้ม, ไม่พ่นลม)', sample: '家', samplePinyin: 'jiā', sampleMeaning: 'บ้าน', speakWord: '今天', speakPinyin: 'jīntiān', speakMeaning: 'วันนี้', note: 'คล้าย จ.จาน แต่ลิ้นแบนกว่าและคมกว่า' },
      { sym: 'q', thai: 'ช (ยิ้ม, พ่นลมแรง)', sample: '去', samplePinyin: 'qù', sampleMeaning: 'ไป', speakWord: '请问', speakPinyin: 'qǐngwèn', speakMeaning: 'ขอถามหน่อย', note: 'พ่นลมแรงคล้าย ช.ช้าง แบบเสียงแหลมคม' },
      { sym: 'x', thai: 'ซ/ส (ยิ้ม, ลมเสียด)', sample: '谢', samplePinyin: 'xiè', sampleMeaning: 'ขอบคุณ', speakWord: '谢谢', speakPinyin: 'xièxie', speakMeaning: 'ขอบคุณ', note: 'เสียงอยู่กึ่งกลางระหว่าง ซ กับ ช (เช่น ซีเย่)' },
    ],
  },
  {
    id: 'retroflex',
    title: 'กลุ่มม้วนลิ้น (zh, ch, sh, r)',
    tip: 'สำคัญมาก! ม้วนปลายลิ้นขึ้นแตะเพดานแข็งด้านบนเล็กน้อย เมื่อคู่กับ i เสียง i จะออกเป็น "อือ" ไม่ใช่ "อี"',
    items: [
      { sym: 'zh', thai: 'จร (ม้วนลิ้น, ไม่พ่นลม)', sample: '中', samplePinyin: 'zhōng', sampleMeaning: 'กลาง / จีน', speakWord: '中国', speakPinyin: 'zhōngguó', speakMeaning: 'ประเทศจีน', note: 'ม้วนลิ้นขึ้นแล้วปล่อยเสียง จ โดยไม่พ่นลม' },
      { sym: 'ch', thai: 'ชร (ม้วนลิ้น, พ่นลม)', sample: '吃', samplePinyin: 'chī', sampleMeaning: 'กิน', speakWord: '吃饭', speakPinyin: 'chīfàn', speakMeaning: 'กินข้าว', note: 'ม้วนลิ้นขึ้นแล้วพ่นลมแรง (ชือ)' },
      { sym: 'sh', thai: 'ซร/ศร (ม้วนลิ้น)', sample: '是', samplePinyin: 'shì', sampleMeaning: 'ใช่ / เป็น', speakWord: '时间', speakPinyin: 'shíjiān', speakMeaning: 'เวลา', note: 'คล้าย sh อังกฤษ แต่ม้วนลิ้นชัดกว่า (ซื่อ)' },
      { sym: 'r', thai: 'ยร/รร (ม้วนลิ้นก้อง)', sample: '热', samplePinyin: 'rè', sampleMeaning: 'ร้อน', speakWord: '认识', speakPinyin: 'rènshi', speakMeaning: 'รู้จัก', note: 'วางลิ้นเหมือน sh แต่สั่นเส้นเสียงคล้าย ย+ร (เย่อะ)' },
    ],
  },
  {
    id: 'sibilants',
    title: 'กลุ่มปลายลิ้นแตะฟัน — ไม่ม้วนลิ้น (z, c, s)',
    tip: 'วางปลายลิ้นราบหลังฟันหน้า ห้ามม้วนลิ้น! เมื่อคู่กับ i เสียง i จะออกเป็น "อือ" (จือ ชือ ซือ)',
    items: [
      { sym: 'z', thai: 'จ+ซ (ไม่พ่นลม)', sample: '在', samplePinyin: 'zài', sampleMeaning: 'อยู่ / กำลัง', speakWord: '再见', speakPinyin: 'zàijiàn', speakMeaning: 'ลาก่อน', note: 'ปลายลิ้นแตะฟันบนเบาๆ คล้าย จือ/ไจ้' },
      { sym: 'c', thai: 'ช+ซ (พ่นลมแรง)', sample: '菜', samplePinyin: 'cài', sampleMeaning: 'กับข้าว / ผัก', speakWord: '菜单', speakPinyin: 'càidān', speakMeaning: 'เมนูอาหาร', note: 'เหมือน ts ใน cats พ่นลมชัด (ไช่)' },
      { sym: 's', thai: 'ซ (ไม่ม้วนลิ้น)', sample: '三', samplePinyin: 'sān', sampleMeaning: 'สาม (3)', speakWord: '三十', speakPinyin: 'sānshí', speakMeaning: 'สามสิบ (30)', note: 'เหมือน ซ.โซ่ ภาษาไทย (ซาน)' },
    ],
  },
  {
    id: 'semivowels',
    title: 'กลุ่มกึ่งสระ (y, w)',
    tip: 'ทำหน้าที่เป็นพยัญชนะนำเมื่อพยางค์ขึ้นต้นด้วยเสียง i, u, ü',
    items: [
      { sym: 'y', thai: 'ย (นำหน้า i / ü)', sample: '一', samplePinyin: 'yī', sampleMeaning: 'หนึ่ง (1)', speakWord: '一起', speakPinyin: 'yìqǐ', speakMeaning: 'ด้วยกัน', note: 'เวลาเจอ yu เช่น 鱼 (yú) คือเสียง ยวี (ü)' },
      { sym: 'w', thai: 'ว (นำหน้า u)', sample: '我', samplePinyin: 'wǒ', sampleMeaning: 'ฉัน', speakWord: '问题', speakPinyin: 'wèntí', speakMeaning: 'ปัญหา / คำถาม', note: 'ออกเสียงเหมือน ว.แหวน (หว่อ)' },
    ],
  },
];

export const PINYIN_FINALS = [
  {
    group: 'สระเดี่ยว 6 ตัว (หัวใจหลัก)',
    items: [
      { sym: 'a', thai: 'อา', sample: '啊', samplePinyin: 'ā', speakWord: '大家', speakPinyin: 'dàjiā', speakMeaning: 'ทุกคน', tip: 'อ้าปากกว้างชัดเจน' },
      { sym: 'o', thai: 'โอ/ออ', sample: '哦', samplePinyin: 'ō', speakWord: '工作', speakPinyin: 'gōngzuò', speakMeaning: 'ทำงาน', tip: 'ห่อปากกลม หลัง b/p/m/f ออกคล้าย อัว (เช่น bō = ปัว)' },
      { sym: 'e', thai: 'เออ', sample: '饿', samplePinyin: 'è', speakWord: '可以', speakPinyin: 'kěyǐ', speakMeaning: 'ได้ / สามารถ', tip: 'ปากกึ่งเปิด ไม่ออกว่า "เอ" (ยกเว้น ie/üe ออกว่า เย/เยว)' },
      { sym: 'i', thai: 'อี (หรือ อือ)', sample: '衣', samplePinyin: 'yī', speakWord: '米饭', speakPinyin: 'mǐfàn', speakMeaning: 'ข้าวสวย', tip: 'ปกติออก อี แต่หลัง zh/ch/sh/r/z/c/s ออกเป็น อือ!' },
      { sym: 'u', thai: 'อู', sample: '五', samplePinyin: 'wǔ', speakWord: '舒服', speakPinyin: 'shūfu', speakMeaning: 'สบาย', tip: 'ห่อปากยื่นไปข้างหน้าเหมือน อู' },
      { sym: 'ü', thai: 'อวี (อู+อี)', sample: '鱼', samplePinyin: 'yú', speakWord: '旅游', speakPinyin: 'lǚyóu', speakMeaning: 'ท่องเที่ยว', tip: 'ทำปากจู๋เหมือนพูด "อู" แต่เปล่งเสียง "อี" ออกมา! (หลัง j/q/x/y จะตัดจุดสองจุดออก)' },
    ],
  },
  {
    group: 'สระประสมยอดฮิต (Compound Finals)',
    items: [
      { sym: 'ai', thai: 'ไอ', sample: '爱', samplePinyin: 'ài', speakWord: '买单', speakPinyin: 'mǎidān', speakMeaning: 'เช็กบิล', tip: 'อา+อี เร็วๆ เหมือนสระไอ' },
      { sym: 'ei', thai: 'เอย', sample: '杯', samplePinyin: 'bēi', speakWord: '飞机', speakPinyin: 'fēijī', speakMeaning: 'เครื่องบิน', tip: 'เหมือน เอย/เอ ในภาษาไทย' },
      { sym: 'ao', thai: 'เอา', sample: '好', samplePinyin: 'hǎo', speakWord: '你好', speakPinyin: 'nǐhǎo', speakMeaning: 'สวัสดี', tip: 'อา+โอ เหมือนสระเอา' },
      { sym: 'ou', thai: 'โอว', sample: '口', samplePinyin: 'kǒu', speakWord: '时候', speakPinyin: 'shíhou', speakMeaning: 'ตอน / เวลา', tip: 'โอ แล้วห่อปากจบเป็น อู' },
      { sym: 'an', thai: 'อัน/อาน', sample: '看', samplePinyin: 'kàn', speakWord: '菜单', speakPinyin: 'càidān', speakMeaning: 'เมนูอาหาร', tip: 'ลงท้าย น ปลายลิ้นแตะเหงือก' },
      { sym: 'en', thai: 'เอิน', sample: '人', samplePinyin: 'rén', speakWord: '很好', speakPinyin: 'hěnhǎo', speakMeaning: 'ดีมาก', tip: 'เออ+น (เช่น เหริน)' },
      { sym: 'ang', thai: 'อัง/อาง', sample: '忙', samplePinyin: 'máng', speakWord: '帮忙', speakPinyin: 'bāngmáng', speakMeaning: 'ช่วยเหลือ', tip: 'ลงท้าย ง เสียงก้องในจมูก' },
      { sym: 'eng', thai: 'เอิง', sample: '冷', samplePinyin: 'lěng', speakWord: '朋友', speakPinyin: 'péngyou', speakMeaning: 'เพื่อน', tip: 'เออ+ง (เช่น เหลิ่ง)' },
      { sym: 'ong', thai: 'อง/โอง', sample: '东', samplePinyin: 'dōng', speakWord: '东西', speakPinyin: 'dōngxi', speakMeaning: 'สิ่งของ', tip: 'โอง สั้นกระชับ (เช่น ตง)' },
      { sym: 'er', thai: 'เออร์ (ม้วนลิ้น)', sample: '二', samplePinyin: 'èr', speakWord: '而且', speakPinyin: 'érqiě', speakMeaning: 'และยัง...', tip: 'เออ แล้วม้วนลิ้นขึ้นทันที' },
    ],
  },
  {
    group: 'สระประสมขึ้นต้นด้วย i / u / ü ที่ใช้บ่อย',
    items: [
      { sym: 'ia / ie', thai: 'เอีย / เอียะ', sample: '谢', samplePinyin: 'xiè', speakWord: '谢谢', speakPinyin: 'xièxie', speakMeaning: 'ขอบคุณ', tip: 'ie ออกเสียงสั้นกว่า เอีย (ซีเย่)' },
      { sym: 'iao / iu', thai: 'เอียว / อิว', sample: '要', samplePinyin: 'yào', speakWord: '牛奶', speakPinyin: 'niúnǎi', speakMeaning: 'นมวัว', tip: 'iu ย่อมาจาก iou ออกเสียง อิโยว (เช่น liù = ลิ่ว)' },
      { sym: 'ian / in / ing', thai: 'เอียน / อิน / อิง', sample: '天', samplePinyin: 'tiān', speakWord: '明天', speakPinyin: 'míngtiān', speakMeaning: 'พรุ่งนี้', tip: 'ian ออกเสียงคล้าย เอียน/เอี๊ยน ไม่ใช่ อี-อัน' },
      { sym: 'ua / uo / ui', thai: 'อวา / อัว / อุย', sample: '说', samplePinyin: 'shuō', speakWord: '水果', speakPinyin: 'shuǐguǒ', speakMeaning: 'ผลไม้', tip: 'ui ย่อมาจาก uei ออกเสียง อุเย/เว่ย (เช่น duì = ตุ้ย)' },
      { sym: 'uan / un / uang', thai: 'อวาน / อุน / อวาง', sample: '快', samplePinyin: 'kuài', speakWord: '喜欢', speakPinyin: 'xǐhuan', speakMeaning: 'ชอบ', tip: 'un ย่อมาจาก uen (เช่น hěn vs hūn)' },
      { sym: 'üe / üan / ün', thai: 'เยว / เยวียน / อวิน', sample: '学', samplePinyin: 'xué', speakWord: '学习', speakPinyin: 'xuéxí', speakMeaning: 'เรียน / ศึกษา', tip: 'จำไว้ว่า j/q/x ไม่เคยผสมกับ u ธรรมดา เห็น ju/qu/xu คือเสียง ü เสมอ!' },
    ],
  },
];

export const MANDARIN_TONES = [
  {
    tone: 1,
    mark: 'ā (ˉ)',
    chao: '55',
    name: 'เสียงที่ 1 (High Flat — สูงคงที่)',
    thaiCompare: 'สูงกว่าเสียงสามัญไทยเล็กน้อย ลากยาวเรียบสม่ำเสมอเหมือนร้องโน้ตสูง',
    example: { hanzi: '妈', pinyin: 'mā', meaning: 'แม่' },
    svgPath: 'M 20 26 L 140 26',
    color: '#D9483B',
  },
  {
    tone: 2,
    mark: 'á (ˊ)',
    chao: '35',
    name: 'เสียงที่ 2 (Rising — พุ่งขึ้น)',
    thaiCompare: 'คล้ายเสียงจัตวาหรือเสียงถามว่า "ห๊ะ?" แต่ขึ้นจากระดับกลางแล้วพุ่งขึ้นสูงทันที ไม่ต้องกดต่ำก่อน',
    example: { hanzi: '麻', pinyin: 'má', meaning: 'ป่าน / ชา (ลิ้นชา)' },
    svgPath: 'M 20 64 Q 80 54 140 26',
    color: '#1F8A5B',
  },
  {
    tone: 3,
    mark: 'ǎ (ˇ)',
    chao: '214',
    name: 'เสียงที่ 3 (Low Dipping — ต่ำลึก)',
    thaiCompare: 'หัวใจคือ "กดเสียงให้ต่ำที่สุดในลำคอ" เวลาพูดในประโยคจริงมักออกแค่ครึ่งเสียง (ต่ำลึก) ไม่ต้องตวัดขึ้นสูง!',
    example: { hanzi: '马', pinyin: 'mǎ', meaning: 'ม้า' },
    svgPath: 'M 20 82 Q 70 112 140 46',
    color: '#2563EB',
  },
  {
    tone: 4,
    mark: 'à (ˋ)',
    chao: '51',
    name: 'เสียงที่ 4 (Falling — ตกแรง)',
    thaiCompare: 'เริ่มสูงแล้วตกลงต่ำอย่างรวดเร็วและเด็ดขาด คล้ายเสียงสั่งว่า "หยุด!" หรือเสียงโทที่ห้วนและคมกว่า',
    example: { hanzi: '骂', pinyin: 'mà', meaning: 'ดุ / ด่า' },
    svgPath: 'M 20 26 Q 80 58 140 106',
    color: '#8B3DFF',
  },
  {
    tone: 0,
    mark: 'a (ไม่มีเครื่องหมาย)',
    chao: 'เบา',
    name: 'เสียงเบา (Neutral Tone)',
    thaiCompare: 'ออกเสียงสั้น เบา และไม่เน้นหนัก เช่น คำลงท้าย 吗 (ma), 呢 (ne) หรือพยางค์หลังของ 谢谢 (xièxie)',
    example: { hanzi: '吗', pinyin: 'ma', meaning: 'ไหม (คำถาม)' },
    svgPath: 'M 65 65 L 95 65',
    color: '#64748B',
  },
];

export const TONE_SANDHI_RULES = [
  {
    title: 'กฎที่ 1: เสียง 3 + เสียง 3 → อ่านเป็น เสียง 2 + เสียง 3',
    formula: '3 + 3 ➔ 2 + 3',
    detail: 'พินอินยังเขียนเป็น 3+3 เหมือนเดิม แต่เวลาพูดจริง พยางค์หน้าต้องเปลี่ยนเป็นเสียง 2 เพื่อให้พูดลื่นไม่ติดคอ',
    examples: [
      { hanzi: '你好', written: 'nǐ hǎo', spoken: 'ní hǎo', meaning: 'สวัสดี' },
      { hanzi: '可以', written: 'kěyǐ', spoken: 'kéyǐ', meaning: 'ได้ / สามารถ' },
      { hanzi: '很好', written: 'hěn hǎo', spoken: 'hén hǎo', meaning: 'ดีมาก' },
    ],
  },
  {
    title: 'กฎที่ 2: คำว่า 不 (bù = ไม่) เปลี่ยนเสียงเมื่อเจอเสียง 4',
    formula: 'bù + เสียง 4 ➔ bú + เสียง 4',
    detail: 'ปกติ 不 ออกเสียง 4 (bù) แต่ถ้าคำถัดไปเป็นเสียง 4 จะเปลี่ยนเป็นเสียง 2 (bú) ทันที',
    examples: [
      { hanzi: '不是', written: 'bù shì', spoken: 'bú shì', meaning: 'ไม่ใช่' },
      { hanzi: '不要', written: 'bù yào', spoken: 'bú yào', meaning: 'ไม่เอา' },
      { hanzi: '不客气', written: 'bù kèqi', spoken: 'bú kèqi', meaning: 'ไม่เป็นไร / ด้วยความยินดี' },
    ],
  },
  {
    title: 'กฎที่ 3: คำว่า 一 (yī = หนึ่ง) ผันตามเสียงคำข้างหลัง',
    formula: 'yī + เสียง 4 ➔ yí | yī + เสียง 1/2/3 ➔ yì',
    detail: 'นับเลขเดี่ยวๆ อ่าน yī (เสียง 1) แต่ถ้าวางหน้าคำอื่น: เจอเสียง 4 อ่าน yí (เสียง 2), เจอเสียง 1/2/3 อ่าน yì (เสียง 4)',
    examples: [
      { hanzi: '一个', written: 'yī gè', spoken: 'yí gè', meaning: 'หนึ่งอัน' },
      { hanzi: '一起', written: 'yīqǐ', spoken: 'yìqǐ', meaning: 'ด้วยกัน' },
      { hanzi: '一点', written: 'yīdiǎn', spoken: 'yìdiǎn', meaning: 'นิดหน่อย' },
    ],
  },
];

// 20 Classic Tone Pair combinations (4 x 5) — the #1 secret to sounding natural in Mandarin!
export const TONE_PAIRS = [
  { pair: '1+1', hanzi: '今天', pinyin: 'jīntiān', meaning: 'วันนี้', note: 'สูงเรียบ + สูงเรียบ' },
  { pair: '1+2', hanzi: '中国', pinyin: 'zhōngguó', meaning: 'ประเทศจีน', note: 'สูงเรียบ + พุ่งขึ้น' },
  { pair: '1+3', hanzi: '飞机', pinyin: 'fēijī', altPair: '1+3', hanzi2: '开始', pinyin2: 'kāishǐ', meaning2: 'เริ่มต้น', note: 'สูงเรียบ + กดต่ำ' },
  { pair: '1+4', hanzi: '高兴', pinyin: 'gāoxìng', meaning: 'ดีใจ', note: 'สูงเรียบ + ตกแรง' },
  { pair: '1+0', hanzi: '妈妈', pinyin: 'māma', meaning: 'คุณแม่', note: 'สูงเรียบ + เบา' },

  { pair: '2+1', hanzi: '明天', pinyin: 'míngtiān', meaning: 'พรุ่งนี้', note: 'พุ่งขึ้น + สูงเรียบ' },
  { pair: '2+2', hanzi: '学习', pinyin: 'xuéxí', meaning: 'เรียน / ศึกษา', note: 'พุ่งขึ้น + พุ่งขึ้น' },
  { pair: '2+3', hanzi: '牛奶', pinyin: 'niúnǎi', meaning: 'นมวัว', note: 'พุ่งขึ้น + กดต่ำ' },
  { pair: '2+4', hanzi: '便宜', pinyin: 'piányi', altHanzi: '文化', altPinyin: 'wénhuà', meaning: 'วัฒนธรรม', note: 'พุ่งขึ้น + ตกแรง' },
  { pair: '2+0', hanzi: '朋友', pinyin: 'péngyou', meaning: 'เพื่อน', note: 'พุ่งขึ้น + เบา' },

  { pair: '3+1', hanzi: '老师', pinyin: 'lǎoshī', meaning: 'คุณครู', note: 'กดต่ำ(ครึ่งเสียง) + สูงเรียบ' },
  { pair: '3+2', hanzi: '旅游', pinyin: 'lǚyóu', meaning: 'ท่องเที่ยว', note: 'กดต่ำ(ครึ่งเสียง) + พุ่งขึ้น' },
  { pair: '3+3', hanzi: '你好', pinyin: 'nǐhǎo', meaning: 'สวัสดี (พูดเป็น 2+3)', note: 'ผันเป็น เสียง 2 + เสียง 3!' },
  { pair: '3+4', hanzi: '米饭', pinyin: 'mǐfàn', meaning: 'ข้าวสวย', note: 'กดต่ำ(ครึ่งเสียง) + ตกแรง' },
  { pair: '3+0', hanzi: '喜欢', pinyin: 'xǐhuan', meaning: 'ชอบ', note: 'กดต่ำ + เบา' },

  { pair: '4+1', hanzi: '面包', pinyin: 'miànbāo', meaning: 'ขนมปัง', note: 'ตกแรง + สูงเรียบ' },
  { pair: '4+2', hanzi: '问题', pinyin: 'wèntí', meaning: 'ปัญหา / คำถาม', note: 'ตกแรง + พุ่งขึ้น' },
  { pair: '4+3', hanzi: '电脑', pinyin: 'diànnǎo', meaning: 'คอมพิวเตอร์', note: 'ตกแรง + กดต่ำ' },
  { pair: '4+4', hanzi: '再见', pinyin: 'zàijiàn', meaning: 'ลาก่อน', note: 'ตกแรง + ตกแรง' },
  { pair: '4+0', hanzi: '谢谢', pinyin: 'xièxie', meaning: 'ขอบคุณ', note: 'ตกแรง + เบา' },
].map((item) => {
  if (item.hanzi2) {
    return { pair: item.pair, hanzi: item.hanzi2, pinyin: item.pinyin2, meaning: item.meaning2, note: item.note };
  }
  if (item.altHanzi) {
    return { pair: item.pair, hanzi: item.altHanzi, pinyin: item.altPinyin, meaning: item.meaning, note: item.note };
  }
  return item;
});

// Sound contrast pairs that Thai speakers frequently confuse
export const CONTRAST_DRILLS = [
  {
    id: 'zh-z',
    title: 'zh (ม้วนลิ้น) vs z (ไม่ม้วนลิ้น)',
    a: { hanzi: '找', pinyin: 'zhǎo', meaning: 'หา / ทอนเงิน', speakWord: '找到', speakPinyin: 'zhǎodào', speakMeaning: 'หาเจอ' },
    b: { hanzi: '早', pinyin: 'zǎo', meaning: 'เช้า', speakWord: '早上', speakPinyin: 'zǎoshang', speakMeaning: 'ตอนเช้า' },
    tip: '找 ม้วนลิ้นขึ้นแล้วค่อยปล่อยเสียง, 早 ปลายลิ้นแตะฟันราบๆ',
  },
  {
    id: 'ch-c',
    title: 'ch (ม้วนลิ้น) vs c (ไม่ม้วนลิ้น)',
    a: { hanzi: '茶', pinyin: 'chá', meaning: 'ชา', speakWord: '喝茶', speakPinyin: 'hēchá', speakMeaning: 'ดื่มชา' },
    b: { hanzi: '擦', pinyin: 'cā', meaning: 'เช็ด', speakWord: '菜单', speakPinyin: 'càidān', speakMeaning: 'เมนู' },
    tip: 'ทั้งคู่พ่นลมแรง ต่างกันที่ ch ม้วนลิ้น c ไม่ม้วนลิ้น',
  },
  {
    id: 'sh-s',
    title: 'sh (ม้วนลิ้น) vs s (ไม่ม้วนลิ้น)',
    a: { hanzi: '十', pinyin: 'shí', meaning: 'สิบ (10)', speakWord: '十四', speakPinyin: 'shísì', speakMeaning: 'สิบสี่ (14)' },
    b: { hanzi: '四', pinyin: 'sì', meaning: 'สี่ (4)', speakWord: '四十', speakPinyin: 'sìshí', speakMeaning: 'สี่สิบ (40)' },
    tip: 'คู่คลาสสิก! 十四 (14: shí-sì) vs 四十 (40: sì-shí) พูดชัดแล้วคนจีนปรบมือให้เลย!',
  },
  {
    id: 'j-zh',
    title: 'j (หน้าลิ้น-ยิ้ม) vs zh (ม้วนลิ้น)',
    a: { hanzi: '鸡', pinyin: 'jī', meaning: 'ไก่', speakWord: '机场', speakPinyin: 'jīchǎng', speakMeaning: 'สนามบิน' },
    b: { hanzi: '知', pinyin: 'zhī', meaning: 'รู้', speakWord: '知道', speakPinyin: 'zhīdào', speakMeaning: 'รู้ / ทราบ' },
    tip: '鸡 ยิ้มออกเสียง อี (จี), 知 ม้วนลิ้นออกเสียง อือ (จรือ)',
  },
  {
    id: 'q-ch',
    title: 'q (หน้าลิ้น-ยิ้ม) vs ch (ม้วนลิ้น)',
    a: { hanzi: '七', pinyin: 'qī', meaning: 'เจ็ด (7)', speakWord: '起床', speakPinyin: 'qǐchuáng', speakMeaning: 'ตื่นนอน' },
    b: { hanzi: '吃', pinyin: 'chī', meaning: 'กิน', speakWord: '吃饭', speakPinyin: 'chīfàn', speakMeaning: 'กินข้าว' },
    tip: '七 เสียงแหลมคม (ชี), 吃 ม้วนลิ้น (ชรือ)',
  },
  {
    id: 'u-v',
    title: 'u (อู) vs ü (อวี)',
    a: { hanzi: '路', pinyin: 'lù', meaning: 'ถนน', speakWord: '马路', speakPinyin: 'mǎlù', speakMeaning: 'ถนน' },
    b: { hanzi: '绿', pinyin: 'lǜ', meaning: 'สีเขียว', speakWord: '绿色', speakPinyin: 'lǜsè', speakMeaning: 'สีเขียว' },
    tip: '路 ทำปากจู๋ออกเสียง อู, 绿 ทำปากจู๋ไว้แต่พูดเสียง อี!',
  },
  {
    id: 'an-ang',
    title: 'an (ตัวสะกด น) vs ang (ตัวสะกด ง)',
    a: { hanzi: '饭', pinyin: 'fàn', meaning: 'ข้าว', speakWord: '米饭', speakPinyin: 'mǐfàn', speakMeaning: 'ข้าวสวย' },
    b: { hanzi: '放', pinyin: 'fàng', meaning: 'วาง / ปล่อย', speakWord: '房间', speakPinyin: 'fángjiān', speakMeaning: 'ห้องพัก' },
    tip: 'สังเกตตอนจบพยางค์: 饭 ปลายลิ้นแตะบน (น), 放 ก้องในจมูก (ง)',
  },
  {
    id: 'b-p',
    title: 'b (ป ไม่พ่นลม) vs p (พ พ่นลม)',
    a: { hanzi: '爸', pinyin: 'bà', meaning: 'พ่อ', speakWord: '爸爸', speakPinyin: 'bàba', speakMeaning: 'คุณพ่อ' },
    b: { hanzi: '怕', pinyin: 'pà', meaning: 'กลัว', speakWord: '害怕', speakPinyin: 'hàipà', speakMeaning: 'หวาดกลัว' },
    tip: '爸 เสียง ป้า ไม่พ่นลม, 怕 เสียง พ่า พ่นลมแรง',
  },
];
