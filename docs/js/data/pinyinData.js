// Comprehensive Pinyin, 4 Tones, Tone Sandhi, 20 Tone Pairs, and Sound Contrast Drills for Thai Learners
// Audited for 100% alignment between Hanzi, Pinyin, Thai explanation, and TTS pronunciation (zero unintended sandhi)

export const PINYIN_INITIAL_GROUPS = [
  {
    id: 'labials',
    title: 'กลุ่มริมฝีปาก (b, p, m, f)',
    tip: 'ข้อควรระวังสำหรับคนไทย: b ในภาษาจีนคือ "ป" (ไม่พ่นลม) ไม่ใช่ "บ" ส่วน p คือ "พ" (พ่นลมแรง)',
    items: [
      { sym: 'b', thai: 'ป (ไม่พ่นลม)', speakWord: '爸爸', speakPinyin: 'bàba', speakMeaning: 'คุณพ่อ', note: 'เม้มปากแล้วปล่อยเบาๆ ไม่มีลมพุ่งออกมา (ป้าปะ)' },
      { sym: 'p', thai: 'พ (พ่นลมแรง)', speakWord: '朋友', speakPinyin: 'péngyou', speakMeaning: 'เพื่อน', note: 'เอากระดาษวางหน้าปาก พูดแล้วกระดาษต้องขยับ (เผิงโหย่ว)' },
      { sym: 'm', thai: 'ม', speakWord: '妈妈', speakPinyin: 'māma', speakMeaning: 'คุณแม่', note: 'ออกเสียงเหมือน ม.ม้า ภาษาไทย (มามะ)' },
      { sym: 'f', thai: 'ฟ', speakWord: '发货', speakPinyin: 'fāhuò', speakMeaning: 'ส่งสินค้า', note: 'ฟันบนแตะริมฝีปากล่างเบาๆ เหมือน ฟ.ฟัน (ฟาฮั่ว)' },
    ],
  },
  {
    id: 'alveolars',
    title: 'กลุ่มปลายลิ้นแตะปุ่มเหงือก (d, t, n, l)',
    tip: 'เหมือนกลุ่มแรกเลย: d คือ "ต" (ไม่พ่นลม) ไม่ใช่ "ด" และ t คือ "ท" (พ่นลมแรง)',
    items: [
      { sym: 'd', thai: 'ต (ไม่พ่นลม)', speakWord: '大家', speakPinyin: 'dàjiā', speakMeaning: 'ทุกคน', note: 'ออกเสียงคล้าย ต.เต่า ไม่ใช่ ด.เด็ก (ต้าเจีย)' },
      { sym: 't', thai: 'ท (พ่นลมแรง)', speakWord: '泰国', speakPinyin: 'Tàiguó', speakMeaning: 'ประเทศไทย', note: 'พ่นลมชัดเจนเหมือน ท.ทหาร (ไท่กั๋ว)' },
      { sym: 'n', thai: 'น', speakWord: '奶茶', speakPinyin: 'nǎichá', speakMeaning: 'ชานม', note: 'ออกเสียงเหมือน น.หนู (ไหน่ฉา)' },
      { sym: 'l', thai: 'ล', speakWord: '老师', speakPinyin: 'lǎoshī', speakMeaning: 'คุณครู', note: 'ออกเสียงเหมือน ล.ลิง (เหล่าซรือ)' },
    ],
  },
  {
    id: 'velars',
    title: 'กลุ่มโคนลิ้น / ลำคอ (g, k, h)',
    tip: 'g คือ "ก" (ไม่พ่นลม), k คือ "ค" (พ่นลม), h คือ "ฮ" ที่มีเสียงเสียดสีเบาๆ ในคอ (คล้าย ข+ฮ)',
    items: [
      { sym: 'g', thai: 'ก (ไม่พ่นลม)', speakWord: '高兴', speakPinyin: 'gāoxìng', speakMeaning: 'ดีใจ', note: 'คล้าย ก.ไก่ ไม่ก้องแบบ g อังกฤษ (เกาซิ่ง)' },
      { sym: 'k', thai: 'ค (พ่นลมแรง)', speakWord: '咖啡', speakPinyin: 'kāfēi', speakMeaning: 'กาแฟ', note: 'พ่นลมจากโคนลิ้นเหมือน ค.ควาย (คาเฟย)' },
      { sym: 'h', thai: 'ฮ/ข (มีลมเสียดคอ)', speakWord: '好吃', speakPinyin: 'hǎochī', speakMeaning: 'อร่อย', note: 'เหมือน ฮ.นกฮูก แต่ให้ลมเสียดเพดานอ่อนเบาๆ (ห่าวชรือ)' },
    ],
  },
  {
    id: 'palatals',
    title: 'กลุ่มหน้าลิ้น — ใช้คู่กับ i และ ü เท่านั้น (j, q, x)',
    tip: 'เคล็ดลับ: กดปลายลิ้นไว้หลังฟันล่าง แล้วยกกลางลิ้นขึ้นหาเพดานปาก พร้อมฉีกยิ้มเล็กน้อย!',
    items: [
      { sym: 'j', thai: 'จ (ยิ้ม, ไม่พ่นลม)', speakWord: '今天', speakPinyin: 'jīntiān', speakMeaning: 'วันนี้', note: 'คล้าย จ.จาน แต่ลิ้นแบนและคมกว่า (จินเทียน)' },
      { sym: 'q', thai: 'ช (ยิ้ม, พ่นลมแรง)', speakWord: '请问', speakPinyin: 'qǐngwèn', speakMeaning: 'ขอถามหน่อย', note: 'พ่นลมแรงคล้าย ช.ช้าง แบบเสียงแหลมคม (ฉิ่งเวิ่น)' },
      { sym: 'x', thai: 'ซ/ส (ยิ้ม, ลมเสียด)', speakWord: '谢谢', speakPinyin: 'xièxie', speakMeaning: 'ขอบคุณ', note: 'เสียงอยู่กึ่งกลางระหว่าง ซ กับ ช (เซี่ยะเซียะ)' },
    ],
  },
  {
    id: 'retroflex',
    title: 'กลุ่มม้วนลิ้น (zh, ch, sh, r)',
    tip: 'สำคัญมาก! ม้วนปลายลิ้นขึ้นแตะเพดานแข็งด้านบนเล็กน้อย เมื่อคู่กับ i เสียง i จะออกเป็น "อือ" ไม่ใช่ "อี"',
    items: [
      { sym: 'zh', thai: 'จร (ม้วนลิ้น, ไม่พ่นลม)', speakWord: '中国', speakPinyin: 'zhōngguó', speakMeaning: 'ประเทศจีน', note: 'ม้วนลิ้นขึ้นแล้วปล่อยเสียง จ โดยไม่พ่นลม (จงกั๋ว)' },
      { sym: 'ch', thai: 'ชร (ม้วนลิ้น, พ่นลม)', speakWord: '吃饭', speakPinyin: 'chīfàn', speakMeaning: 'กินข้าว', note: 'ม้วนลิ้นขึ้นแล้วพ่นลมแรง (ชรือฟั่น)' },
      { sym: 'sh', thai: 'ซร/ศร (ม้วนลิ้น)', speakWord: '时间', speakPinyin: 'shíjiān', speakMeaning: 'เวลา', note: 'คล้าย sh อังกฤษ แต่ม้วนลิ้นชัดกว่า (ซรื๋อเจียน)' },
      { sym: 'r', thai: 'ยร/รร (ม้วนลิ้นก้อง)', speakWord: '认识', speakPinyin: 'rènshi', speakMeaning: 'รู้จัก', note: 'วางลิ้นเหมือน sh แต่สั่นเส้นเสียงคล้าย ย+ร (เยิ่นซรือ)' },
    ],
  },
  {
    id: 'sibilants',
    title: 'กลุ่มปลายลิ้นแตะฟัน — ไม่ม้วนลิ้น (z, c, s)',
    tip: 'วางปลายลิ้นราบหลังฟันหน้า ห้ามม้วนลิ้น! เมื่อคู่กับ i เสียง i จะออกเป็น "อือ" (จือ ชือ ซือ)',
    items: [
      { sym: 'z', thai: 'จ+ซ (ไม่พ่นลม)', speakWord: '再见', speakPinyin: 'zàijiàn', speakMeaning: 'ลาก่อน', note: 'ปลายลิ้นแตะหลังฟันหน้าแบบไม่ม้วนลิ้น (ไจ้เจี้ยน)' },
      { sym: 'c', thai: 'ช+ซ (พ่นลมแรง)', speakWord: '菜单', speakPinyin: 'càidān', speakMeaning: 'เมนูอาหาร', note: 'เหมือนเสียง ts ใน cats พ่นลมชัดไม่ม้วนลิ้น (ไช่ตาน)' },
      { sym: 's', thai: 'ซ (ไม่ม้วนลิ้น)', speakWord: '三十', speakPinyin: 'sānshí', speakMeaning: 'สามสิบ (30)', note: 'เหมือน ซ.โซ่ ภาษาไทย ปลายลิ้นราบไม่ม้วน (ซานซรื๋อ)' },
    ],
  },
  {
    id: 'semivowels',
    title: 'กลุ่มกึ่งสระ (y, w)',
    tip: 'ทำหน้าที่เป็นพยัญชนะนำเมื่อพยางค์ขึ้นต้นด้วยเสียง i, u, ü',
    items: [
      { sym: 'y', thai: 'ย (นำหน้า i / ü)', speakWord: '一起', speakPinyin: 'yìqǐ', speakMeaning: 'ด้วยกัน', note: 'หน้า i ออกเสียง ยี ส่วนหน้า u (เช่น 鱼 yú) คือเสียง ยวี (ü)' },
      { sym: 'w', thai: 'ว (นำหน้า u)', speakWord: '问题', speakPinyin: 'wèntí', speakMeaning: 'ปัญหา / คำถาม', note: 'ออกเสียงเหมือน ว.แหวน (เวิ่นถี)' },
    ],
  },
];

export const PINYIN_FINALS = [
  {
    group: 'สระเดี่ยว 6 ตัว (หัวใจหลัก)',
    items: [
      { sym: 'a', thai: 'อา', speakWord: '妈妈', speakPinyin: 'māma', speakMeaning: 'คุณแม่', tip: 'อ้าปากกว้างชัดเจน (มา-มะ)' },
      { sym: 'o', thai: 'โอ / อัว', speakWord: '菠萝', speakPinyin: 'bōluó', speakMeaning: 'สับปะรด', tip: 'ห่อปากกลม หลัง b/p/m/f ออกคล้าย อัว (ปัว-หลัว)' },
      { sym: 'e', thai: 'เออ', speakWord: '哥哥', speakPinyin: 'gēge', speakMeaning: 'พี่ชาย', tip: 'ปากกึ่งเปิด ออกเสียง "เออ" ไม่ใช่ "เอ" (เกอ-เกอะ)' },
      { sym: 'i', thai: 'อี (หรือ อือ)', speakWord: '米饭', speakPinyin: 'mǐfàn', speakMeaning: 'ข้าวสวย', tip: 'ปกติออก อี (หมี่ฟั่น) แต่หลัง zh/ch/sh/r/z/c/s ออกเป็น อือ!' },
      { sym: 'u', thai: 'อู', speakWord: '舒服', speakPinyin: 'shūfu', speakMeaning: 'สบาย', tip: 'ห่อปากยื่นไปข้างหน้าเหมือน อู (ซรู-ฟุ)' },
      { sym: 'ü', thai: 'อวี (อู+อี)', speakWord: '旅游', speakPinyin: 'lǚyóu', speakMeaning: 'ท่องเที่ยว', tip: 'ทำปากจู๋เหมือนพูด "อู" แต่เปล่งเสียง "อี" ออกมา! (หลวี่-โหยว)' },
    ],
  },
  {
    group: 'สระประสมยอดฮิต (Compound Finals)',
    items: [
      { sym: 'ai', thai: 'ไอ', speakWord: '买单', speakPinyin: 'mǎidān', speakMeaning: 'เช็กบิล', tip: 'อา+อี เร็วๆ เหมือนสระไอ (ใหม่-ตาน)' },
      { sym: 'ei', thai: 'เอย', speakWord: '飞机', speakPinyin: 'fēijī', speakMeaning: 'เครื่องบิน', tip: 'เหมือน เอย/เอ ในภาษาไทย (เฟย-จี)' },
      { sym: 'ao', thai: 'เอา', speakWord: '高兴', speakPinyin: 'gāoxìng', speakMeaning: 'ดีใจ', tip: 'อา+โอ เหมือนสระเอา (เกา-ซิ่ง)' },
      { sym: 'ou', thai: 'โอว', speakWord: '牛肉', speakPinyin: 'niúròu', speakMeaning: 'เนื้อวัว', tip: 'โอ แล้วห่อปากจบเป็น อู (หนิว-โย่ว)' },
      { sym: 'an', thai: 'อัน / อาน', speakWord: '菜单', speakPinyin: 'càidān', speakMeaning: 'เมนูอาหาร', tip: 'ลงท้าย น ปลายลิ้นแตะเหงือกบน (ไช่-ตาน)' },
      { sym: 'en', thai: 'เอิน', speakWord: '认真', speakPinyin: 'rènzhēn', speakMeaning: 'ตั้งใจ', tip: 'เออ+น ชัดเจนทั้งสองพยางค์ (เยิ่น-เจิน)' },
      { sym: 'ang', thai: 'อัง / อาง', speakWord: '帮忙', speakPinyin: 'bāngmáng', speakMeaning: 'ช่วยเหลือ', tip: 'ลงท้าย ง เสียงก้องในจมูก (ปัง-หมาง)' },
      { sym: 'eng', thai: 'เอิง', speakWord: '朋友', speakPinyin: 'péngyou', speakMeaning: 'เพื่อน', tip: 'เออ+ง ก้องในจมูก (เผิง-โหย่ว)' },
      { sym: 'ong', thai: 'อง / โอง', speakWord: '东西', speakPinyin: 'dōngxi', speakMeaning: 'สิ่งของ', tip: 'โอง สั้นกระชับ (ตง-ซิ)' },
      { sym: 'er', thai: 'เออร์ (ม้วนลิ้น)', speakWord: '而且', speakPinyin: 'érqiě', speakMeaning: 'และยัง...', tip: 'ออก เออ แล้วม้วนลิ้นขึ้นทันที (เอ๋อร์-เฉี่ย)' },
    ],
  },
  {
    group: 'สระประสมขึ้นต้นด้วย i / u / ü ที่ใช้บ่อย',
    items: [
      { sym: 'ia / ie', thai: 'เอีย / เอียะ', speakWord: '谢谢', speakPinyin: 'xièxie', speakMeaning: 'ขอบคุณ', tip: 'ie ออกเสียงสั้นกว่า เอีย เช่น 谢谢 = เซี่ยะ-เซียะ' },
      { sym: 'iao / iu', thai: 'เอียว / อิว', speakWord: '牛奶', speakPinyin: 'niúnǎi', speakMeaning: 'นมวัว', tip: 'iu ย่อมาจาก iou ออกเสียง อิโยว (หนิว-ไหน่)' },
      { sym: 'ian / in / ing', thai: 'เอียน / อิน / อิง', speakWord: '明天', speakPinyin: 'míngtiān', speakMeaning: 'พรุ่งนี้', tip: 'ian ออกเสียงคล้าย เอียน ไม่ใช่ อี-อัน (หมิง-เทียน)' },
      { sym: 'ua / uo / ui', thai: 'อวา / อัว / อุย', speakWord: '说话', speakPinyin: 'shuōhuà', speakMeaning: 'พูดคุย', tip: 'คำนี้รวมทั้ง uo (ซรัว) และ ua (ฮว่า)! ส่วน ui ย่อจาก uei (เช่น duì = ตุ้ย)' },
      { sym: 'uan / un / uang', thai: 'อวาน / อุน / อวาง', speakWord: '欢迎', speakPinyin: 'huānyíng', speakMeaning: 'ยินดีต้อนรับ', tip: 'uan ออก อวาน (ฮวน-อิ๋ง) ส่วน un ย่อจาก uen (เช่น chūn = ชรุน)' },
      { sym: 'üe / üan / ün', thai: 'เยว / เยวียน / อวิน', speakWord: '学习', speakPinyin: 'xuéxí', speakMeaning: 'เรียน / ศึกษา', tip: 'จำไว้ว่า j/q/x/y ไม่ผสมกับ u ธรรมดา เห็น ju/qu/xu/yu คือเสียง ü เสมอ! (เสวีย-สี)' },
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
    thaiCompare: 'ออกเสียงสั้น เบา และไม่เน้นหนัก จะเกิดกับพยางค์หลังเสมอ เช่น 吗 ใน 好吗 (hǎo ma) หรือพยางค์หลังของ 谢谢 (xièxie)',
    example: { hanzi: '好吗', pinyin: 'hǎo ma', meaning: 'ดีไหม? (ฟังเสียงเบาตรง 吗)' },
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

// 20 Classic Tone Pair combinations (4 x 5) — 100% verified tone pairs
export const TONE_PAIRS = [
  { pair: '1+1', hanzi: '今天', pinyin: 'jīntiān', meaning: 'วันนี้', note: 'สูงเรียบ + สูงเรียบ' },
  { pair: '1+2', hanzi: '中国', pinyin: 'zhōngguó', meaning: 'ประเทศจีน', note: 'สูงเรียบ + พุ่งขึ้น' },
  { pair: '1+3', hanzi: '开始', pinyin: 'kāishǐ', meaning: 'เริ่มต้น', note: 'สูงเรียบ + กดต่ำ' },
  { pair: '1+4', hanzi: '高兴', pinyin: 'gāoxìng', meaning: 'ดีใจ', note: 'สูงเรียบ + ตกแรง' },
  { pair: '1+0', hanzi: '妈妈', pinyin: 'māma', meaning: 'คุณแม่', note: 'สูงเรียบ + เบา' },

  { pair: '2+1', hanzi: '明天', pinyin: 'míngtiān', meaning: 'พรุ่งนี้', note: 'พุ่งขึ้น + สูงเรียบ' },
  { pair: '2+2', hanzi: '学习', pinyin: 'xuéxí', meaning: 'เรียน / ศึกษา', note: 'พุ่งขึ้น + พุ่งขึ้น' },
  { pair: '2+3', hanzi: '牛奶', pinyin: 'niúnǎi', meaning: 'นมวัว', note: 'พุ่งขึ้น + กดต่ำ' },
  { pair: '2+4', hanzi: '文化', pinyin: 'wénhuà', meaning: 'วัฒนธรรม', note: 'พุ่งขึ้น + ตกแรง' },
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
];

// Sound contrast pairs that Thai speakers frequently confuse — tip matches exact displayed words!
export const CONTRAST_DRILLS = [
  {
    id: 'zh-z',
    title: 'zh (ม้วนลิ้น) vs z (ไม่ม้วนลิ้น)',
    a: { speakWord: '找到', speakPinyin: 'zhǎodào', speakMeaning: 'หาเจอ' },
    b: { speakWord: '早上', speakPinyin: 'zǎoshang', speakMeaning: 'ตอนเช้า' },
    tip: '找到 (zhǎo) ม้วนลิ้นขึ้นแล้วปล่อยเสียง, 早上 (zǎo) ปลายลิ้นแตะหลังฟันราบๆ ไม่ม้วนลิ้น',
  },
  {
    id: 'ch-c',
    title: 'ch (ม้วนลิ้น) vs c (ไม่ม้วนลิ้น)',
    a: { speakWord: '茶杯', speakPinyin: 'chábēi', speakMeaning: 'แก้วชา' },
    b: { speakWord: '菜单', speakPinyin: 'càidān', speakMeaning: 'เมนูอาหาร' },
    tip: 'ทั้งคู่พ่นลมแรง ต่างกันที่ 茶杯 (chá) ม้วนลิ้น ส่วน 菜单 (cài) ปลายลิ้นราบไม่ม้วนลิ้น',
  },
  {
    id: 'sh-s',
    title: 'sh (ม้วนลิ้น) vs s (ไม่ม้วนลิ้น)',
    a: { speakWord: '十四', speakPinyin: 'shísì', speakMeaning: 'สิบสี่ (14)' },
    b: { speakWord: '四十', speakPinyin: 'sìshí', speakMeaning: 'สี่สิบ (40)' },
    tip: 'คู่คลาสสิก! 十四 (14: shí ม้วนลิ้น → sì ไม่ม้วน) vs 四十 (40: sì ไม่ม้วน → shí ม้วนลิ้น)',
  },
  {
    id: 'j-zh',
    title: 'j (หน้าลิ้น-ยิ้ม) vs zh (ม้วนลิ้น)',
    a: { speakWord: '机场', speakPinyin: 'jīchǎng', speakMeaning: 'สนามบิน' },
    b: { speakWord: '知道', speakPinyin: 'zhīdào', speakMeaning: 'รู้ / ทราบ' },
    tip: '机场 (jī) ฉีกยิ้มออกเสียง อี (จี), 知道 (zhī) ม้วนลิ้นออกเสียง อือ (จรือ)',
  },
  {
    id: 'q-ch',
    title: 'q (หน้าลิ้น-ยิ้ม) vs ch (ม้วนลิ้น)',
    a: { speakWord: '七点', speakPinyin: 'qīdiǎn', speakMeaning: 'เจ็ดโมง (7:00)' },
    b: { speakWord: '吃饭', speakPinyin: 'chīfàn', speakMeaning: 'กินข้าว' },
    tip: '七点 (qī) ฉีกยิ้มเสียงแหลมคม (ชี), 吃饭 (chī) ม้วนลิ้นพ่นลม (ชรือ)',
  },
  {
    id: 'u-v',
    title: 'u (อู) vs ü (อวี)',
    a: { speakWord: '马路', speakPinyin: 'mǎlù', speakMeaning: 'ถนน' },
    b: { speakWord: '绿色', speakPinyin: 'lǜsè', speakMeaning: 'สีเขียว' },
    tip: '马路 (lù) ทำปากจู๋ออกเสียง อู (ลู่), 绿色 (lǜ) ทำปากจู๋ไว้แต่เปล่งเสียง อี (ลวี่)!',
  },
  {
    id: 'an-ang',
    title: 'an (ตัวสะกด น) vs ang (ตัวสะกด ง)',
    a: { speakWord: '米饭', speakPinyin: 'mǐfàn', speakMeaning: 'ข้าวสวย' },
    b: { speakWord: '放假', speakPinyin: 'fàngjià', speakMeaning: 'วันหยุด / ปิดเทอม' },
    tip: 'ฟังท้ายพยางค์ fàn vs fàng: 米饭 (fàn) จบด้วย น ปลายลิ้นแตะบน, 放假 (fàng) จบด้วย ง ก้องจมูก',
  },
  {
    id: 'b-p',
    title: 'b (ป ไม่พ่นลม) vs p (พ พ่นลม)',
    a: { speakWord: '爸爸', speakPinyin: 'bàba', speakMeaning: 'คุณพ่อ' },
    b: { speakWord: '害怕', speakPinyin: 'hàipà', speakMeaning: 'หวาดกลัว' },
    tip: '爸爸 (bà) เสียง ป้า ไม่พ่นลม, 害怕 (pà) เสียง พ่า พ่นลมแรง',
  },
];

// Expanded 16-word bank for randomized Step 1 Tone Listening Quizzes (zero repetition!)
export const TONE_QUIZ_BANK = [
  { hanzi: '妈', pinyin: 'mā', tone: 1, meaning: 'แม่' },
  { hanzi: '八', pinyin: 'bā', tone: 1, meaning: 'แปด (8)' },
  { hanzi: '书', pinyin: 'shū', tone: 1, meaning: 'หนังสือ' },
  { hanzi: '吃', pinyin: 'chī', tone: 1, meaning: 'กิน' },
  { hanzi: '麻', pinyin: 'má', tone: 2, meaning: 'ป่าน / ชา' },
  { hanzi: '茶', pinyin: 'chá', tone: 2, meaning: 'ชา' },
  { hanzi: '人', pinyin: 'rén', tone: 2, meaning: 'คน' },
  { hanzi: '来', pinyin: 'lái', tone: 2, meaning: 'มา' },
  { hanzi: '马', pinyin: 'mǎ', tone: 3, meaning: 'ม้า' },
  { hanzi: '水', pinyin: 'shuǐ', tone: 3, meaning: 'น้ำ' },
  { hanzi: '我', pinyin: 'wǒ', tone: 3, meaning: 'ฉัน' },
  { hanzi: '好', pinyin: 'hǎo', tone: 3, meaning: 'ดี' },
  { hanzi: '骂', pinyin: 'mà', tone: 4, meaning: 'ดุ / ด่า' },
  { hanzi: '大', pinyin: 'dà', tone: 4, meaning: 'ใหญ่' },
  { hanzi: '去', pinyin: 'qù', tone: 4, meaning: 'ไป' },
  { hanzi: '热', pinyin: 'rè', tone: 4, meaning: 'ร้อน' },
];

// Interactive Syllable Combiner sets (Initial x Final -> real 4-tone Mandarin examples!)
export const SYLLABLE_COMBO_GROUPS = [
  {
    combo: 'b + a',
    label: 'ba (ปา)',
    tones: [
      { tone: 1, hanzi: '八', pinyin: 'bā', meaning: 'แปด (8)' },
      { tone: 2, hanzi: '拔', pinyin: 'bá', meaning: 'ถอน / ดึง' },
      { tone: 3, hanzi: '把', pinyin: 'bǎ', meaning: 'จับ / คำช่วย 把' },
      { tone: 4, hanzi: '爸', pinyin: 'bà', meaning: 'พ่อ' },
    ],
  },
  {
    combo: 'd + a',
    label: 'da (ตา)',
    tones: [
      { tone: 1, hanzi: '搭', pinyin: 'dā', meaning: 'โดยสาร / ต่อ' },
      { tone: 2, hanzi: '答', pinyin: 'dá', meaning: 'ตอบ' },
      { tone: 3, hanzi: '打', pinyin: 'dǎ', meaning: 'ตี / โทร / เรียกรถ' },
      { tone: 4, hanzi: '大', pinyin: 'dà', meaning: 'ใหญ่' },
    ],
  },
  {
    combo: 'sh + i',
    label: 'shi (ซรือ — ม้วนลิ้น)',
    tones: [
      { tone: 1, hanzi: '师', pinyin: 'shī', meaning: 'ครู / อาจารย์' },
      { tone: 2, hanzi: '十', pinyin: 'shí', meaning: 'สิบ (10)' },
      { tone: 3, hanzi: '使', pinyin: 'shǐ', meaning: 'ใช้ / ทำให้' },
      { tone: 4, hanzi: '是', pinyin: 'shì', meaning: 'ใช่ / เป็น' },
    ],
  },
  {
    combo: 'zh + i',
    label: 'zhi (จรือ — ม้วนลิ้น)',
    tones: [
      { tone: 1, hanzi: '知', pinyin: 'zhī', meaning: 'รู้' },
      { tone: 2, hanzi: '直', pinyin: 'zhí', meaning: 'ตรง' },
      { tone: 3, hanzi: '纸', pinyin: 'zhǐ', meaning: 'กระดาษ' },
      { tone: 4, hanzi: '治', pinyin: 'zhì', meaning: 'รักษา' },
    ],
  },
  {
    combo: 'j + i',
    label: 'ji (จี — ยิ้ม)',
    tones: [
      { tone: 1, hanzi: '机', pinyin: 'jī', meaning: 'เครื่องจักร/บิน' },
      { tone: 2, hanzi: '急', pinyin: 'jí', meaning: 'รีบด่วน' },
      { tone: 3, hanzi: '几', pinyin: 'jǐ', meaning: 'กี่' },
      { tone: 4, hanzi: '记', pinyin: 'jì', meaning: 'จำ / จด' },
    ],
  },
  {
    combo: 'q + i',
    label: 'qi (ชี — ยิ้มพ่นลม)',
    tones: [
      { tone: 1, hanzi: '七', pinyin: 'qī', meaning: 'เจ็ด (7)' },
      { tone: 2, hanzi: '骑', pinyin: 'qí', meaning: 'ขี่ (รถ/ม้า)' },
      { tone: 3, hanzi: '起', pinyin: 'qǐ', meaning: 'ลุกขึ้น / เริ่ม' },
      { tone: 4, hanzi: '气', pinyin: 'qì', meaning: 'อากาศ / โกรธ' },
    ],
  },
  {
    combo: 'x + i',
    label: 'xi (ซี — ยิ้ม)',
    tones: [
      { tone: 1, hanzi: '西', pinyin: 'xī', meaning: 'ทิศตะวันตก' },
      { tone: 2, hanzi: '习', pinyin: 'xí', meaning: 'ฝึกฝน' },
      { tone: 3, hanzi: '洗', pinyin: 'xǐ', meaning: 'ล้าง' },
      { tone: 4, hanzi: '细', pinyin: 'xì', meaning: 'ละเอียด' },
    ],
  },
  {
    combo: 'y + u (ü)',
    label: 'yu (ยวี — ปากจู๋พูดอี)',
    tones: [
      { tone: 1, hanzi: '淤', pinyin: 'yū', meaning: 'ตกตะกอน' },
      { tone: 2, hanzi: '鱼', pinyin: 'yú', meaning: 'ปลา' },
      { tone: 3, hanzi: '雨', pinyin: 'yǔ', meaning: 'ฝน' },
      { tone: 4, hanzi: '遇', pinyin: 'yù', meaning: 'พบเจอ' },
    ],
  },
];

// 3-4 Syllable Tone Flow Drills (bridge from 2-syllable words to real spoken fluency!)
export const TONE_FLOW_PHRASES = [
  { hanzi: '对不起', pinyin: 'duìbuqǐ', meaning: 'ขอโทษครับ/ค่ะ', tones: '4 + 0 + 3' },
  { hanzi: '没关系', pinyin: 'méi guānxi', meaning: 'ไม่เป็นไร', tones: '2 + 1 + 0' },
  { hanzi: '不客气', pinyin: 'bú kèqi', meaning: 'ด้วยความยินดี', tones: '2 + 4 + 0' },
  { hanzi: '多少钱', pinyin: 'duōshao qián', meaning: 'ราคาเท่าไหร่', tones: '1 + 0 + 2' },
  { hanzi: '不好意思', pinyin: 'bù hǎoyìsi', meaning: 'ขอโทษนะครับ/รบกวนหน่อย', tones: '4 + 3 + 4 + 0' },
  { hanzi: '听不懂', pinyin: 'tīng bù dǒng', meaning: 'ฟังไม่เข้าใจ', tones: '1 + 4 + 3' },
  { hanzi: '请说慢一点', pinyin: 'qǐng shuō màn yìdiǎn', meaning: 'กรุณาพูดช้าลงหน่อย', tones: '3 + 1 + 4 + 4 + 3' },
  { hanzi: '现在几点了', pinyin: 'xiànzài jǐ diǎn le', meaning: 'ตอนนี้กี่โมงแล้ว', tones: '4 + 4 + 3→2 + 3 + 0' },
  { hanzi: '我要冰奶茶', pinyin: 'wǒ yào bīng nǎichá', meaning: 'ผมเอาชานมเย็น', tones: '3 + 4 + 1 + 3 + 2' },
  { hanzi: '非常感谢您', pinyin: 'fēicháng gǎnxiè nín', meaning: 'ขอบคุณคุณมากๆ ครับ', tones: '1 + 2 + 3 + 4 + 2' },
];
