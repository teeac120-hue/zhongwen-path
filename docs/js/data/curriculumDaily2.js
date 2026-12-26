// Track 1 Phase 2: ชีวิตประจำวันระดับกลาง (Lessons 21–24, HSK 2-3)

export const DAILY_LESSONS_P2 = [
  {
    id: 'daily-7',
    track: 'daily',
    order: 21,
    level: 'HSK 2 · เฟส 2 ชีวิตประจำวัน',
    title: 'ครอบครัว ความสัมพันธ์ และแนะนำคนใกล้ตัว',
    subtitle: 'เล่าเรื่องสมาชิกในครอบครัว อายุ สถานะ และความคล้ายคลึงของคนในบ้าน',
    vocab: [
      { id: 'd7-v1', hanzi: '家人', pinyin: 'jiārén', thaiPhonetic: 'เจียเหริน', meaning: 'คนในครอบครัว', cue: '家 (บ้าน) + 人 (คน)' },
      { id: 'd7-v2', hanzi: '父母', pinyin: 'fùmǔ', thaiPhonetic: 'ฟู่มู่', meaning: 'พ่อแม่ (ภาษาสุภาพ)', cue: 'ภาษาพูดใช้ 爸爸妈妈' },
      { id: 'd7-v3', hanzi: '兄弟姐妹', pinyin: 'xiōngdì jiěmèi', thaiPhonetic: 'ซงตี้ เจี่ยเม่ย', meaning: 'พี่น้อง (ชายหญิง)', cue: '哥哥 พี่ชาย · 姐姐 พี่สาว · 弟弟 น้องชาย · 妹妹 น้องสาว' },
      { id: 'd7-v4', hanzi: '结婚', pinyin: 'jiéhūn', thaiPhonetic: 'เจี๋ยฮุน', meaning: 'แต่งงาน', cue: '结婚了吗？ (แต่งงานหรือยัง?)' },
      { id: 'd7-v5', hanzi: '孩子', pinyin: 'háizi', thaiPhonetic: 'ไหจึ', meaning: 'ลูก / เด็ก', cue: '儿子 (ลูกชาย) · 女儿 (ลูกสาว)' },
      { id: 'd7-v6', hanzi: '岁', pinyin: 'suì', thaiPhonetic: 'ซุ่ย', meaning: 'ขวบ / ปี (อายุ)', cue: '今年三十岁 (ปีนี้อายุ 30 ปี — ไม่ต้องใส่ 是!)' },
      { id: 'd7-v7', hanzi: '长得像', pinyin: 'zhǎng de xiàng', thaiPhonetic: 'จ่าง เตอ เซี่ยง', meaning: 'หน้าตาเหมือน...', cue: '你长得很像你妈妈 (คุณหน้าตาเหมือนคุณแม่มาก)' },
      { id: 'd7-v8', hanzi: '照顾', pinyin: 'zhàogù', thaiPhonetic: 'เจ้ากู้', meaning: 'ดูแล', cue: '照顾好自己 (ดูแลตัวเองดีๆ นะ)' },
    ],
    dialogue: [
      { speaker: 'A', role: 'เพื่อนจีน', hanzi: '你家里有几口人？有兄弟姐妹吗？', pinyin: 'Nǐ jiālǐ yǒu jǐ kǒu rén? Yǒu xiōngdì jiěmèi ma?', thaiPhonetic: 'หนี่ เจียหลี่ โหย่ว จี่ โข่ว เหริน? โหย่ว ซงตี้ เจี่ยเม่ย มะ?', meaning: 'ที่บ้านคุณมีกี่คนเหรอ? มีพี่น้องไหม?' },
      { speaker: 'B', role: 'คุณ', hanzi: '我家有四口人：父母、一个妹妹和我。', pinyin: 'Wǒ jiā yǒu sì kǒu rén: fùmǔ, yí gè mèimei hé wǒ.', thaiPhonetic: 'หว่อ เจีย โหย่ว ซื่อ โข่ว เหริน: ฟู่มู่, อี๋ เกอะ เม่ยเมย เหอ หว่อ.', meaning: 'บ้านผมมี 4 คนครับ พ่อแม่ น้องสาวหนึ่งคน แล้วก็ผม' },
      { speaker: 'A', role: 'เพื่อนจีน', hanzi: '你妹妹多大了？还在读书还是工作了？', pinyin: 'Nǐ mèimei duō dà le? Hái zài dúshū háishi gōngzuò le?', thaiPhonetic: 'หนี่ เม่ยเมย ตัว ต้า เลอ? ไห ไจ้ ตู๋ซรู ไหซรื่อ กงจั้ว เลอ?', meaning: 'น้องสาวคุณอายุเท่าไหร่แล้ว? ยังเรียนอยู่หรือทำงานแล้ว?' },
      { speaker: 'B', role: 'คุณ', hanzi: '她今年二十四岁，已经工作两年了，长得特别像我妈妈。', pinyin: 'Tā jīnnián èrshísì suì, yǐjīng gōngzuò liǎng nián le, zhǎng de tèbié xiàng wǒ māma.', thaiPhonetic: 'ทา จินเหนียน เอ้อร์ซรือซื่อ ซุ่ย, อี่จิง กงจั้ว เหลี่ยง เหนียน เลอ, จ่าง เตอ เท่อเปี๋ย เซี่ยง หว่อ มามะ.', meaning: 'ปีนี้น้องอายุ 24 ปี ทำงานมา 2 ปีแล้วครับ หน้าตาเหมือนแม่ผมมากเลย' },
      { speaker: 'A', role: 'เพื่อนจีน', hanzi: '真好！平时要多回家看看父母，也要照顾好自己。', pinyin: 'Zhēn hǎo! Píngshí yào duō huíjiā kànkan fùmǔ, yě yào zhàogù hǎo zìjǐ.', thaiPhonetic: 'เจิน ห่าว! ผิงซรือ เย่า ตัว หุยเจีย คั่นคัน ฟู่มู่, เหย่ เย่า เจ้ากู้ ห่าว จื้อจี่.', meaning: 'ดีจังเลย! ปกติก็หมั่นกลับบ้านไปเยี่ยมพ่อแม่ แล้วก็ดูแลตัวเองดีๆ ด้วยนะ' },
    ],
    grammar: [
      {
        pattern: 'คำถามเลือกตอบ: A + 还是 (háishi) + B？',
        explanation: 'ใช้ "还是" สำหรับคำว่า "หรือ" ในประโยคคำถามเท่านั้น (ถ้าประโยคบอกเล่าใช้ 或者 huòzhě)',
        examples: [
          { hanzi: '你喝咖啡还是喝茶？', pinyin: 'Nǐ hē kāfēi háishi hē chá?', meaning: 'คุณดื่มกาแฟหรือดื่มชา?' },
          { hanzi: '他结婚了还是单身？', pinyin: 'Tā jiéhūn le háishi dānshēn?', meaning: 'เขาแต่งงานแล้วหรือยังโสด?' },
        ],
      },
      {
        pattern: 'การบอกอายุโดยไม่ใช้ 是: ประธาน + 今年 + ตัวเลข + 岁',
        explanation: 'ในภาษาจีนห้ามพูด 我是三十岁 ให้พูดตรงๆ ว่า 我今年三十岁 หรือ 我三十岁',
        examples: [
          { hanzi: '我今年二十八岁。', pinyin: 'Wǒ jīnnián èrshíbā suì.', meaning: 'ปีนี้ฉันอายุ 28 ปี' },
          { hanzi: '你多大了？', pinyin: 'Nǐ duō dà le?', meaning: 'คุณอายุเท่าไหร่แล้ว? (ใช้ถามคนวัยใกล้เคียงกัน)' },
        ],
      },
    ],
    builders: [
      { meaning: 'ที่บ้านผมมีสี่คนครับ', tokens: ['我家', '有', '四口人。'], answer: '我家有四口人。' },
      { meaning: 'คุณดื่มกาแฟหรือดื่มชาครับ?', tokens: ['你', '喝咖啡', '还是', '喝茶？'], answer: '你喝咖啡还是喝茶？' },
      { meaning: 'ปีนี้น้องสาวอายุยี่สิบสี่ปี', tokens: ['妹妹', '今年', '二十四', '岁。'], answer: '妹妹今年二十四岁。' },
    ],
  },
  {
    id: 'daily-8',
    track: 'daily',
    order: 22,
    level: 'HSK 2 · เฟส 2 ชีวิตประจำวัน',
    title: 'สภาพอากาศ ฤดูกาล และการแต่งตัว',
    subtitle: 'คุยเรื่องอากาศ ร้อน หนาว ฝนตก พยากรณ์อากาศ และเตรียมเสื้อผ้า',
    vocab: [
      { id: 'd8-v1', hanzi: '天气', pinyin: 'tiānqì', thaiPhonetic: 'เทียนชี่', meaning: 'สภาพอากาศ', cue: '今天天气怎么样？ (วันนี้อากาศเป็นไงบ้าง?)' },
      { id: 'd8-v2', hanzi: '下雨 / 下雪', pinyin: 'xiàyǔ / xiàxuě', thaiPhonetic: 'เซี่ยอวี่ / เซี่ยเสวี่ย', meaning: 'ฝนตก / หิมะตก', cue: '下 (ลงมา) + 雨 (ฝน) / 雪 (หิมะ)' },
      { id: 'd8-v3', hanzi: '冷 / 凉快', pinyin: 'lěng / liángkuai', thaiPhonetic: 'เหลิ่ง / เหลียงไคว่', meaning: 'หนาว / เย็นสบาย', cue: '暖和 (nuǎnhuo) = อบอุ่น' },
      { id: 'd8-v4', hanzi: '温度 / 度', pinyin: 'wēndù / dù', thaiPhonetic: 'เวินตู้ / ตู้', meaning: 'อุณหภูมิ / องศา', cue: '零下五度 (ติดลบ 5 องศา)' },
      { id: 'd8-v5', hanzi: '天气预报', pinyin: 'tiānqì yùbào', thaiPhonetic: 'เทียนชี่ อวี้เป้า', meaning: 'พยากรณ์อากาศ', cue: '预报 (คาดการณ์ล่วงหน้า)' },
      { id: 'd8-v6', hanzi: '带伞', pinyin: 'dài sǎn', thaiPhonetic: 'ไต้ ส่าน', meaning: 'พกร่ม', cue: '记得带伞 (อย่าลืมพกร่มนะ)' },
      { id: 'd8-v7', hanzi: '外套', pinyin: 'wàitào', thaiPhonetic: 'ไว่เท่าว', meaning: 'เสื้อคลุม / แจ็กเก็ต', cue: '多穿一件外套 (ใส่เสื้อคลุมเพิ่มอีกตัว)' },
      { id: 'd8-v8', hanzi: '季节', pinyin: 'jìjié', thaiPhonetic: 'จี้เจี๋ย', meaning: 'ฤดูกาล', cue: '春天 ใบไม้ผลิ · 夏天 ร้อน · 秋天 ใบไม้ร่วง · 冬天 หนาว' },
    ],
    dialogue: [
      { speaker: 'A', role: 'คุณ', hanzi: '北京十月份天气怎么样？冷不冷？', pinyin: 'Běijīng shí yuèfèn tiānqì zěnmeyàng? Lěng bu lěng?', thaiPhonetic: 'เป่ยจิง ซรือ เยว่เฟิ่น เทียนชี่ เจิ่นเมอยั่ง? เหลิ่ง ปุ เหลิ่ง?', meaning: 'ปักกิ่งเดือนตุลาคมอากาศเป็นยังไงครับ? หนาวไหม?' },
      { speaker: 'B', role: 'เพื่อนจีน', hanzi: '秋天最舒服了！白天二十度左右，很凉快，但是早晚有点冷。', pinyin: 'Qiūtiān zuì shūfu le! Báitiān èrshí dù zuǒyòu, hěn liángkuai, dànshì zǎowǎn yǒudiǎn lěng.', thaiPhonetic: 'ชิวเทียน จุ้ย ซรูฟุ เลอ! ไป๋เทียน เอ้อร์ซรือ ตู้ จั่วโย่ว, เหิ่น เหลียงไคว่, ตั้นซรื่อ เจ่าหวั่น โหยวเตี่ยน เหลิ่ง.', meaning: 'ฤดูใบไม้ร่วงสบายที่สุดเลย! กลางวันประมาณ 20 องศา เย็นสบาย แต่เช้ากับค่ำจะหนาวหน่อย' },
      { speaker: 'A', role: 'คุณ', hanzi: '那我需要带厚外套吗？', pinyin: 'Nà wǒ xūyào dài hòu wàitào ma?', thaiPhonetic: 'น่า หว่อ ซวีเย่า ไต้ โฮ่ว ไว่เท่าว มะ?', meaning: 'งั้นผมต้องพกเสื้อคลุมหนาๆ ไปไหมครับ?' },
      { speaker: 'B', role: 'เพื่อนจีน', hanzi: '带一件薄外套就行。我看天气预报说这周末可能会下雨。', pinyin: 'Dài yí jiàn báo wàitào jiù xíng. Wǒ kàn tiānqì yùbào shuō zhè zhōumò kěnéng huì xiàyǔ.', thaiPhonetic: 'ไต้ อี๋ เจี้ยน เป๋า ไว่เท่าว จิ้ว สิง. หว่อ คั่น เทียนชี่ อวี้เป้า ซรัว เจ้อ โจวโม่ เข่อเหนิง ฮุ่ย เซี่ยอวี่.', meaning: 'พกเสื้อคลุมบางๆ สักตัวก็พอครับ ฉันดูพยากรณ์อากาศบอกว่าเสาร์อาทิตย์นี้อาจจะฝนตกนะ' },
      { speaker: 'A', role: 'คุณ', hanzi: '好的，我会记得带伞，谢谢提醒！', pinyin: 'Hǎo de, wǒ huì jìde dài sǎn, xièxie tíxǐng!', thaiPhonetic: 'ห่าว เตอ, หว่อ ฮุ่ย จี้เตอ ไต้ ส่าน, เซี่ยะเซียะ ถีสิ่ง!', meaning: 'โอเคครับ ผมจะจำไว้ว่าต้องพกร่ม ขอบคุณที่เตือนนะ!' },
    ],
    grammar: [
      {
        pattern: 'จำนวน + 左右 (zuǒyòu) = ประมาณ / ราวๆ...',
        explanation: 'วางไว้ "ข้างหลัง" ตัวเลขหรือเวลา เช่น 二十度左右 (ประมาณ 20 องศา), 三点左右 (ประมาณบ่าย 3 โมง)',
        examples: [
          { hanzi: '大概十五分钟左右。', pinyin: 'Dàgài shíwǔ fēnzhōng zuǒyòu.', meaning: 'ประมาณ 15 นาที' },
          { hanzi: '温度在二十度左右。', pinyin: 'Wēndù zài èrshí dù zuǒyòu.', meaning: 'อุณหภูมิอยู่ที่ประมาณ 20 องศา' },
        ],
      },
      {
        pattern: '可能会 (kěnéng huì) + กริยา = อาจจะ...',
        explanation: 'ใช้คาดการณ์อนาคตที่ไม่แน่ใจ 100% เช่น 可能会下雨 (อาจจะฝนตก)',
        examples: [
          { hanzi: '明天可能会下雪。', pinyin: 'Míngtiān kěnéng huì xiàxuě.', meaning: 'พรุ่งนี้อาจจะหิมะตก' },
          { hanzi: '我可能会晚到十分钟。', pinyin: 'Wǒ kěnéng huì wǎndào shí fēnzhōng.', meaning: 'ฉันอาจจะมาช้า 10 นาที' },
        ],
      },
    ],
    builders: [
      { meaning: 'เสาร์อาทิตย์นี้อาจจะฝนตก', tokens: ['这个周末', '可能会', '下雨。'], answer: '这个周末可能会下雨。' },
      { meaning: 'กลางวันประมาณยี่สิบองศา', tokens: ['白天', '二十度', '左右。'], answer: '白天二十度左右。' },
      { meaning: 'อย่าลืมพกร่มและเสื้อคลุมนะ', tokens: ['记得', '带伞', '和外套。'], answer: '记得带伞和外套。' },
    ],
  },
  {
    id: 'daily-9',
    track: 'daily',
    order: 23,
    level: 'HSK 2-3 · ใช้จริงในจีน',
    title: 'ธนาคาร ซิมมือถือ และอินเทอร์เน็ตในจีน',
    subtitle: 'ซื้อซิมการ์ด เติมเน็ต แลกเงินที่ธนาคาร และแก้ปัญหาสัญญาณ/แอปจ่ายเงิน',
    vocab: [
      { id: 'd9-v1', hanzi: '手机卡', pinyin: 'shǒujīkǎ', thaiPhonetic: 'โส่วจีข่า', meaning: 'ซิมการ์ดมือถือ', cue: '办一张手机卡 (เปิดซิมมือถือสักใบ)' },
      { id: 'd9-v2', hanzi: '流量', pinyin: 'liúliàng', thaiPhonetic: 'หลิวเลี่ยง', meaning: 'เน็ตมือถือ (Data)', cue: '流量不够了 (เน็ตไม่พอแล้ว)' },
      { id: 'd9-v3', hanzi: '信号', pinyin: 'xìnhào', thaiPhonetic: 'ซิ่นฮ่าว', meaning: 'สัญญาณ (มือถือ/Wi-Fi)', cue: '这里没有信号 (ตรงนี้ไม่มีสัญญาณ)' },
      { id: 'd9-v4', hanzi: '充电宝', pinyin: 'chōngdiànbǎo', thaiPhonetic: 'ชงเตี้ยนเป่า', meaning: 'พาวเวอร์แบงก์', cue: 'ในจีนเช่าพาวเวอร์แบงก์ได้แทบทุกร้านอาหาร!' },
      { id: 'd9-v5', hanzi: '银行', pinyin: 'yínháng', thaiPhonetic: 'อิ๋นหัง', meaning: 'ธนาคาร', cue: '注意: 行 ในคำนี้อ่าน háng ไม่ใช่ xíng!' },
      { id: 'd9-v6', hanzi: '换钱 / 汇率', pinyin: 'huànqián / huìlǜ', thaiPhonetic: 'ฮ่วนเฉียน / ฮุ่ยลวี่', meaning: 'แลกเงิน / อัตราแลกเปลี่ยน', cue: '今天汇率是多少？ (วันนี้อัตราแลกเปลี่ยนเท่าไหร่?)' },
      { id: 'd9-v7', hanzi: '绑定', pinyin: 'bǎngdìng', thaiPhonetic: 'ป่างติ้ง', meaning: 'ผูก (บัตรเครดิต/บัญชี)', cue: '绑定银行卡 (ผูกบัตรธนาคาร)' },
      { id: 'd9-v8', hanzi: '验证码', pinyin: 'yànzhèngmǎ', thaiPhonetic: 'เยี่ยนเจิ้งหม่า', meaning: 'รหัส OTP ยืนยันตัวตน', cue: '收不到验证码 (รับรหัส OTP ไม่ได้ — เจอบ่อยมากในจีน!)' },
    ],
    dialogue: [
      { speaker: 'A', role: 'คุณ', hanzi: '你好，我想办一张当地的手机卡，需要流量多一点的。', pinyin: 'Nǐ hǎo, wǒ xiǎng bàn yì zhāng dāngdì de shǒujīkǎ, xūyào liúliàng duō yìdiǎn de.', thaiPhonetic: 'หนี ห่าว, หว่อ เสี่ยง ปั้น อี้ จัง ตังตี้ เตอ โส่วจีข่า, ซวีเย่า หลิวเลี่ยง ตัว อี้เตี่ยน เตอ.', meaning: 'สวัสดีครับ ผมอยากเปิดซิมท้องถิ่นสักใบ ขอแบบเน็ตเยอะหน่อยครับ' },
      { speaker: 'B', role: 'พนักงาน', hanzi: '好的，请出示护照。这个套餐有三十G流量，还可以接短信验证码。', pinyin: 'Hǎo de, qǐng chūshì hùzhào. Zhège tàocān yǒu sānshí G liúliàng, hái kěyǐ jiē duǎnxìn yànzhèngmǎ.', thaiPhonetic: 'ห่าว เตอ, ฉิ่ง ชรูซรื่อ ฮู่เจ้า. เจ้อเกอะ เท่าวชาน โหย่ว ซานซรือ จี หลิวเลี่ยง, ไห เข๋ออี่ เจีย ต่วนซิ่น เยี่ยนเจิ้งหม่า.', meaning: 'ได้ครับ ขอพาสปอร์ตหน่อย แพ็กเกจนี้มีเน็ต 30GB แล้วก็รับ SMS รหัส OTP ได้ด้วยครับ' },
      { speaker: 'A', role: 'คุณ', hanzi: '太实用了！请问附近哪儿可以租充电宝？我手机快没电了。', pinyin: 'Tài shíyòng le! Qǐngwèn fùjìn nǎr kěyǐ zū chōngdiànbǎo? Wǒ shǒujī kuài méi diàn le.', thaiPhonetic: 'ไท่ ซรือย่ง เลอ! ฉิ่งเวิ่น ฟู่จิ้น หน่าเออร์ เข๋ออี่ จู ชงเตี้ยนเป่า? หว่อ โส่วจี ไคว่ เหมย เตี้ยน เลอ.', meaning: 'ใช้งานสะดวกมาก! ขอถามหน่อยแถวนี้เช่าพาวเวอร์แบงก์ตรงไหนได้ครับ? มือถือผมแบตใกล้หมดแล้ว' },
      { speaker: 'B', role: 'พนักงาน', hanzi: '门口便利店就有，用支付宝扫码就能借。', pinyin: 'Ménkǒu biànlìdiàn jiù yǒu, yòng Zhīfùbǎo sǎomǎ jiù néng jiè.', thaiPhonetic: 'เหมินโข่ว เปี้ยนลี่เตี้ยน จิ้ว โหย่ว, ย่ง จรือฟู่เป่า เส่าหม่า จิ้ว เหนิง เจี้ย.', meaning: 'ร้านสะดวกซื้อหน้าประตูมีเลยครับ ใช้ Alipay สแกนก็ยืมได้เลย' },
      { speaker: 'A', role: 'คุณ', hanzi: '明白了，谢谢你帮忙激活！', pinyin: 'Míngbai le, xièxie nǐ bāngmáng jīhuó!', thaiPhonetic: 'หมิงไป่ เลอ, เซี่ยะเซียะ หนี่ ปังหมาง จีหัว!', meaning: 'เข้าใจแล้วครับ ขอบคุณที่ช่วยเปิดใช้งานให้นะครับ!' },
    ],
    grammar: [
      {
        pattern: '快 (kuài) + เหตุการณ์ + 了 (le) = ใกล้จะ...แล้ว!',
        explanation: 'ใช้บอกสิ่งที่กำลังจะเกิดขึ้นในอีกไม่กี่นาที เช่น 快没电了 (แบตใกล้หมดแล้ว), 快到了 (ใกล้ถึงแล้ว)',
        examples: [
          { hanzi: '我手机快没电了。', pinyin: 'Wǒ shǒujī kuài méi diàn le.', meaning: 'มือถือฉันแบตใกล้หมดแล้ว' },
          { hanzi: '火车快开了！', pinyin: 'Huǒchē kuài kāi le!', meaning: 'รถไฟใกล้จะออกแล้ว!' },
        ],
      },
      {
        pattern: 'กริยา + 不到 (bú dào) = ทำ...ไม่ได้/ไม่สำเร็จ (หาไม่เจอ/รับไม่ได้)',
        explanation: 'เช่น 找不到 (หาไม่เจอ), 买不到 (หาซื้อไม่ได้), 收不到验证码 (รับรหัส OTP ไม่ได้)',
        examples: [
          { hanzi: '我收不到验证码。', pinyin: 'Wǒ shōu bú dào yànzhèngmǎ.', meaning: 'ฉันรับรหัส OTP ไม่ได้' },
          { hanzi: '我找不到我的手机了。', pinyin: 'Wǒ zhǎo bú dào wǒ de shǒujī le.', meaning: 'ฉันหามือถือตัวเองไม่เจอแล้ว' },
        ],
      },
    ],
    builders: [
      { meaning: 'มือถือผมแบตใกล้หมดแล้ว', tokens: ['我手机', '快', '没电', '了。'], answer: '我手机快没电了。' },
      { meaning: 'ผมรับรหัส OTP ไม่ได้ครับ', tokens: ['我', '收不到', '验证码。'], answer: '我收不到验证码。' },
      { meaning: 'แถวนี้เช่าพาวเวอร์แบงก์ที่ไหนได้ครับ?', tokens: ['附近', '哪儿可以', '租充电宝？'], answer: '附近哪儿可以租充电宝？' },
    ],
  },
  {
    id: 'daily-10',
    track: 'daily',
    order: 24,
    level: 'HSK 3 · เฟส 2 ชีวิตประจำวัน',
    title: 'เช่าห้อง พักอาศัย และแจ้งซ่อมของในบ้าน',
    subtitle: 'ถามค่าเช่า มัดจำ ค่าน้ำไฟ และติดต่อเจ้าของห้อง/นิติบุคคลเมื่อของเสีย',
    vocab: [
      { id: 'd10-v1', hanzi: '租房', pinyin: 'zūfáng', thaiPhonetic: 'จูฝาง', meaning: 'เช่าบ้าน / เช่าห้อง', cue: '房东 (fángdōng) = เจ้าของห้อง' },
      { id: 'd10-v2', hanzi: '房租', pinyin: 'fángzū', thaiPhonetic: 'ฝางจู', meaning: 'ค่าเช่าห้อง', cue: '一个月房租多少？ (ค่าเช่าเดือนละเท่าไหร่?)' },
      { id: 'd10-v3', hanzi: '押金', pinyin: 'yājīn', thaiPhonetic: 'ยาจิน', meaning: 'เงินมัดจำ (ประกันห้อง)', cue: '押一付三 (มัดจำ 1 เดือน จ่ายล่วงหน้า 3 เดือน — ระบบมาตรฐานในจีน!)' },
      { id: 'd10-v4', hanzi: '水电费', pinyin: 'shuǐdiànfèi', thaiPhonetic: 'สุ่ยเตี้ยนเฟ่ย', meaning: 'ค่าน้ำค่าไฟ', cue: '包水电费吗？ (รวมค่าน้ำค่าไฟไหม?)' },
      { id: 'd10-v5', hanzi: '家具', pinyin: 'jiājù', thaiPhonetic: 'เจียจวี้', meaning: 'เฟอร์นิเจอร์', cue: '家具齐全 (เฟอร์นิเจอร์ครบครัน)' },
      { id: 'd10-v6', hanzi: '漏水 / 堵了', pinyin: 'lòushuǐ / dǔ le', thaiPhonetic: 'โล่วสุ่ย / ตู่ เลอ', meaning: 'น้ำรั่ว / ท่อตัน', cue: '洗手间漏水了 (ห้องน้ำรั่วแล้ว)' },
      { id: 'd10-v7', hanzi: '修理 / 师傅', pinyin: 'xiūlǐ / shīfu', thaiPhonetic: 'ซิวหลี่ / ซรือฟุ', meaning: 'ซ่อมแซม / ช่างซ่อม', cue: '找师傅来修一下 (เรียกช่างมาซ่อมหน่อย)' },
      { id: 'd10-v8', hanzi: '安静 / 方便', pinyin: 'ānjìng / fāngbiàn', thaiPhonetic: 'อันจิ้ง / ฟางเปี้ยน', meaning: 'เงียบสงบ / สะดวกสบาย', cue: '交通很方便 (เดินทางสะดวกมาก)' },
    ],
    dialogue: [
      { speaker: 'A', role: 'คุณ', hanzi: '房东你好，我想看一下这套一室一厅的房子。房租多少钱一个月？', pinyin: 'Fángdōng nǐ hǎo, wǒ xiǎng kàn yíxià zhè tào yíshì yìtīng de fángzi. Fángzū duōshao qián yí gè yuè?', thaiPhonetic: 'ฝางตง หนี ห่าว, หว่อ เสี่ยง คั่น อี๋เซี่ย เจ้อ เท่าว อี๋ซรื่อ อี้ทิง เตอ ฝางจึ. ฝางจู ตัวเส่า เฉียน อี๋ เกอะ เยว่?', meaning: 'สวัสดีครับเจ้าของห้อง ผมอยากขอดูห้อง 1 ห้องนอน 1 ห้องนั่งเล่นนี้ครับ ค่าเช่าเดือนละเท่าไหร่ครับ?' },
      { speaker: 'B', role: 'เจ้าของห้อง', hanzi: '三千五一个月，押一付三，家具家电齐全，离地铁站只要五分钟。', pinyin: 'Sānqiān wǔ yí gè yuè, yā yī fù sān, jiājù jiādiàn qíquán, lí dìtiězhàn zhǐyào wǔ fēnzhōng.', thaiPhonetic: 'ซานเชียน อู่ อี๋ เกอะ เยว่, ยา อี ฟู่ ซาน, เจียจวี้ เจียเตี้ยน ฉีเฉวียน, หลี ตี้เถี่ยจั้น จรื่อเย่า อู่ เฟินจง.', meaning: 'เดือนละ 3,500 หยวนครับ มัดจำ 1 จ่าย 3 เฟอร์นิเจอร์เครื่องใช้ไฟฟ้าครบ ห่างจากรถไฟใต้ดินแค่ 5 นาที' },
      { speaker: 'A', role: 'คุณ', hanzi: '环境挺安静的！请问包含水电费和网费吗？', pinyin: 'Huánjìng tǐng ānjìng de! Qǐngwèn bāohán shuǐdiànfèi hé wǎngfèi ma?', thaiPhonetic: 'หวนจิ้ง ถิ่ง อันจิ้ง เตอ! ฉิ่งเวิ่น เปาหาน สุ่ยเตี้ยนเฟ่ย เหอ หว่างเฟ่ย มะ?', meaning: 'สภาพแวดล้อมเงียบดีเลยครับ! ขอถามหน่อยรวมค่าน้ำไฟกับค่าเน็ตไหมครับ?' },
      { speaker: 'B', role: 'เจ้าของห้อง', hanzi: '网费我包，水电费按实际用量交。如果以后东西坏了，随时联系我找师傅修。', pinyin: 'Wǎngfèi wǒ bāo, shuǐdiànfèi àn shíjì yòngliàng jiāo. Rúguǒ yǐhòu dōngxi huài le, suíshí liánxì wǒ zhǎo shīfu xiū.', thaiPhonetic: 'หว่างเฟ่ย หว่อ เปา, สุ่ยเตี้ยนเฟ่ย อั้น ซรือจี้ ย่งเลี่ยง เจียว. ยู่กั่ว อี่โฮ่ว ตงซิ ฮ่วย เลอ, สุยซรือ เหลียนซี่ หว่อ จ่าว ซรือฟุ ซิว.', meaning: 'ค่าเน็ตผมออกให้ครับ ค่าน้ำไฟจ่ายตามใช้จริง ถ้าวันหลังของอะไรเสียติดต่อผมเรียกช่างมาซ่อมได้ตลอดเลย' },
      { speaker: 'A', role: 'คุณ', hanzi: '太靠谱了！那我们什么时候签合同？', pinyin: 'Tài kàopǔ le! Nà wǒmen shénme shíhou qiān hétong?', thaiPhonetic: 'ไท่ เข่าผู่ เลอ! น่า หว่อเมิน เสินเมอ ซรือโฮ่ว เชียน เหอถง?', meaning: 'ไว้ใจได้มากเลยครับ! งั้นพวกเราจะเซ็นสัญญากันเมื่อไหร่ดีครับ?' },
    ],
    grammar: [
      {
        pattern: '离 (lí) + สถานที่ + ระยะทาง/เวลา = ห่างจาก...แค่ไหน',
        explanation: 'ใช้บอกระยะห่างระหว่างสองจุด เช่น 我家离地铁站很近 (บ้านฉันอยู่ใกล้สถานีรถไฟใต้ดินมาก)',
        examples: [
          { hanzi: '这里离地铁站很近。', pinyin: 'Zhèlǐ lí dìtiězhàn hěn jìn.', meaning: 'ที่นี่อยู่ใกล้สถานีรถไฟใต้ดินมาก' },
          { hanzi: '酒店离机场只要二十分钟。', pinyin: 'Jiǔdiàn lí jīchǎng zhǐyào èrshí fēnzhōng.', meaning: 'โรงแรมห่างจากสนามบินแค่ 20 นาที' },
        ],
      },
      {
        pattern: '只要 (zhǐyào) + จำนวน/เงื่อนไข = แค่...ก็พอ',
        explanation: 'ใช้เน้นความง่ายหรือจำนวนน้อย เช่น 只要五分钟 (ใช้เวลาแค่ 5 นาที)',
        examples: [
          { hanzi: '只要五分钟就到了。', pinyin: 'Zhǐyào wǔ fēnzhōng jiù dào le.', meaning: 'แค่ 5 นาทีก็ถึงแล้ว' },
          { hanzi: '只要每天练习，就能说好。', pinyin: 'Zhǐyào měitiān liànxí, jiù néng shuō hǎo.', meaning: 'แค่ฝึกทุกวัน ก็พูดเก่งได้แน่นอน' },
        ],
      },
    ],
    builders: [
      { meaning: 'ที่นี่อยู่ใกล้สถานีรถไฟใต้ดินมาก', tokens: ['这里', '离', '地铁站', '很近。'], answer: '这里离地铁站很近。' },
      { meaning: 'ขอถามหน่อยรวมค่าน้ำค่าไฟไหมครับ?', tokens: ['请问', '包含', '水电费', '吗？'], answer: '请问包含水电费吗？' },
      { meaning: 'ถ้าของเสียก็ติดต่อฉันได้ตลอดเลย', tokens: ['如果', '东西坏了，', '随时联系我。'], answer: '如果东西坏了，随时联系我。' },
    ],
  },
];
