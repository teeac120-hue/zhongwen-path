// Track 2: การท่องเที่ยวในจีน (Travel in China — 5 Lessons, Level 2)

export const TRAVEL_LESSONS = [
  {
    id: 'travel-1',
    track: 'travel',
    order: 7,
    level: 'HSK 2 · ท่องเที่ยว',
    title: 'สนามบิน ตม. และเดินทางเข้าเมือง',
    subtitle: 'ตอบคำถาม ตม. รับกระเป๋า แลกเงิน/ซิม และเรียกแท็กซี่เข้าเมือง',
    vocab: [
      { id: 't1-v1', hanzi: '护照', pinyin: 'hùzhào', thaiPhonetic: 'ฮู่เจ้า', meaning: 'หนังสือเดินทาง (Passport)', cue: 'ยื่นให้ ตม. พร้อมพูด 这是我的护照' },
      { id: 't1-v2', hanzi: '旅游', pinyin: 'lǚyóu', thaiPhonetic: 'หลวี่โหยว', meaning: 'ท่องเที่ยว', cue: '我来旅游 (ฉันมาท่องเที่ยว — ตอบ ตม. ได้ทันที!)' },
      { id: 't1-v3', hanzi: '行李', pinyin: 'xíngli', thaiPhonetic: 'สิงหลี่', meaning: 'กระเป๋าเดินทาง', cue: '取行李 (qǔ xíngli) = รับกระเป๋า' },
      { id: 't1-v4', hanzi: '机场', pinyin: 'jīchǎng', thaiPhonetic: 'จีฉ่าง', meaning: 'สนามบิน', cue: '机 (เครื่องบิน) + 场 (ลาน/สนาม)' },
      { id: 't1-v5', hanzi: '打车', pinyin: 'dǎchē', thaiPhonetic: 'ต่าเชอ', meaning: 'เรียกแท็กซี่ / Didi', cue: 'ภาษาพูดที่ใช้จริงมากกว่า 坐出租车' },
      { id: 't1-v6', hanzi: '登机口', pinyin: 'dēngjīkǒu', thaiPhonetic: 'เติงจีโข่ว', meaning: 'ประตูขึ้นเครื่อง (Gate)', cue: '登 (ขึ้น) + 机 (เครื่อง) + 口 (ประตู)' },
      { id: 't1-v7', hanzi: '待几天', pinyin: 'dāi jǐ tiān', thaiPhonetic: 'ไต จี่ เทียน', meaning: 'อยู่กี่วัน', cue: '待 (dāi) = พักอยู่ ตอบว่า 待五天 (อยู่ 5 วัน)' },
      { id: 't1-v8', hanzi: '酒店', pinyin: 'jiǔdiàn', thaiPhonetic: 'จิ่วเตี้ยน', meaning: 'โรงแรม', cue: 'บอกแท็กซี่ว่า 我去这个酒店 (ผมไปโรงแรมนี้)' },
    ],
    dialogue: [
      { speaker: 'A', role: 'เจ้าหน้าที่ ตม.', hanzi: '你好，请出示你的护照。你来中国做什么？', pinyin: 'Nǐ hǎo, qǐng chūshì nǐ de hùzhào. Nǐ lái Zhōngguó zuò shénme?', thaiPhonetic: 'หนี ห่าว, ฉิ่ง ชรูซรื่อ หนี่ เตอ ฮู่เจ้า. หนี่ ไหล จงกั๋ว จั้ว เสินเมอ?', meaning: 'สวัสดีครับ กรุณาแสดงพาสปอร์ต คุณมาจีนเพื่อทำอะไรครับ?' },
      { speaker: 'B', role: 'คุณ', hanzi: '你好，我来旅游，打算待一个星期。', pinyin: 'Nǐ hǎo, wǒ lái lǚyóu, dǎsuàn dāi yí gè xīngqī.', thaiPhonetic: 'หนี ห่าว, หว่อ ไหล หลวี่โหยว, ต่าซ่วน ไต อี๋ เกอะ ซิงชี.', meaning: 'สวัสดีครับ ผมมาท่องเที่ยว ตั้งใจจะอยู่ 1 สัปดาห์ครับ' },
      { speaker: 'A', role: 'เจ้าหน้าที่ ตม.', hanzi: '好的，欢迎来中国！取行李在前面。', pinyin: 'Hǎo de, huānyíng lái Zhōngguó! Qǔ xíngli zài qiánmiàn.', thaiPhonetic: 'ห่าว เตอ, ฮวนอิ๋ง ไหล จงกั๋ว! ฉวี่ สิงหลี่ ไจ้ เฉียนเมี่ยน.', meaning: 'เรียบร้อยครับ ยินดีต้อนรับสู่ประเทศจีน! รับกระเป๋าอยู่ด้านหน้าครับ' },
      { speaker: 'B', role: 'คุณ (ขึ้นรถ)', hanzi: '师傅你好，我要去市中心的酒店，这是地址。', pinyin: 'Shīfu nǐ hǎo, wǒ yào qù shìzhōngxīn de jiǔdiàn, zhè shì dìzhǐ.', thaiPhonetic: 'ซรือฟุ หนี ห่าว, หว่อ เย่า ชวี่ ซรื่อจงซิน เตอ จิ่วเตี้ยน, เจ้อ ซื่อ ตี้จรื่อ.', meaning: 'พี่คนขับสวัสดีครับ ผมจะไปโรงแรมใจกลางเมือง นี่คือที่อยู่ครับ' },
      { speaker: 'A', role: 'คนขับรถ', hanzi: '没问题，大概四十分钟到，请系好安全带。', pinyin: 'Méi wèntí, dàgài sìshí fēnzhōng dào, qǐng jì hǎo ānquándài.', thaiPhonetic: 'เหมย เวิ่นถี, ต้าไก้ ซื่อซรือ เฟินจง เต้า, ฉิ่ง จี้ ห่าว อันเฉวียนไต้.', meaning: 'ไม่มีปัญหา ประมาณ 40 นาทีถึงครับ รบกวนคาดเข็มขัดนิรภัยด้วยนะ' },
    ],
    grammar: [
      {
        pattern: '来 (lái) / 去 (qù) + สถานที่ + ทำอะไร',
        explanation: 'โครงสร้างง่ายมากเหมือนภาษาไทย! เช่น "มาจีนท่องเที่ยว" = 来中国旅游',
        examples: [
          { hanzi: '我来上海旅游。', pinyin: 'Wǒ lái Shànghǎi lǚyóu.', meaning: 'ฉันมาเที่ยวเซี่ยงไฮ้' },
          { hanzi: '我去机场接朋友。', pinyin: 'Wǒ qù jīchǎng jiē péngyou.', meaning: 'ฉันไปสนามบินรับเพื่อน' },
        ],
      },
      {
        pattern: 'การเรียกคนขับรถว่า 师傅 (shīfu)',
        explanation: 'ในจีนเวลาเรียกคนขับแท็กซี่ พนักงานซ่อม หรือช่างฝีมือ ให้เรียกว่า 师傅 (ซรือฟุ = อาจารย์/พี่คนขับ) จะสุภาพและเป็นกันเองมาก!',
        examples: [
          { hanzi: '师傅，麻烦在这里停一下。', pinyin: 'Shīfu, máfan zài zhèlǐ tíng yíxià.', meaning: 'พี่คนขับ รบกวนจอดตรงนี้หน่อยครับ' },
          { hanzi: '师傅，到机场大概要多久？', pinyin: 'Shīfu, dào jīchǎng dàgài yào duōjiǔ?', meaning: 'พี่ครับ ไปสนามบินใช้เวลาประมาณนานแค่ไหน?' },
        ],
      },
    ],
    builders: [
      { meaning: 'ผมมาประเทศจีนเพื่อท่องเที่ยวครับ', tokens: ['我', '来中国', '旅游。'], answer: '我来中国旅游。' },
      { meaning: 'ตั้งใจจะพักอยู่หนึ่งสัปดาห์', tokens: ['打算', '待', '一个星期。'], answer: '打算待一个星期。' },
      { meaning: 'พี่คนขับ รบกวนจอดตรงนี้หน่อยครับ', tokens: ['师傅，', '麻烦', '在这里', '停一下。'], answer: '师傅，麻烦在这里停一下。' },
    ],
  },
  {
    id: 'travel-2',
    track: 'travel',
    order: 8,
    level: 'HSK 2 · ท่องเที่ยว',
    title: 'โรงแรม เช็กอิน และแจ้งปัญหาห้องพัก',
    subtitle: 'เช็กอินโรงแรม ถามรหัส Wi-Fi เวลาอาหารเช้า ฝากกระเป๋า และเช็กเอาต์',
    vocab: [
      { id: 't2-v1', hanzi: '预订', pinyin: 'yùdìng', thaiPhonetic: 'อวี้ติ้ง', meaning: 'จองล่วงหน้า', cue: '我预订了房间 (ผมจองห้องไว้แล้ว)' },
      { id: 't2-v2', hanzi: '入住', pinyin: 'rùzhù', thaiPhonetic: 'ยู่จู้', meaning: 'เช็กอิน (เข้าพัก)', cue: '办理入住 (bànlǐ rùzhù) = ทำเรื่องเช็กอิน' },
      { id: 't2-v3', hanzi: '退房', pinyin: 'tuìfáng', thaiPhonetic: 'ทุ่ยฝาง', meaning: 'เช็กเอาต์ (คืนห้อง)', cue: '退 (คืน) + 房 (ห้อง)' },
      { id: 't2-v4', hanzi: '房卡', pinyin: 'fángkǎ', thaiPhonetic: 'ฝางข่า', meaning: 'คีย์การ์ดห้องพัก', cue: '卡 (kǎ) ทับศัพท์คำว่า Card!' },
      { id: 't2-v5', hanzi: '密码', pinyin: 'mìmǎ', thaiPhonetic: 'มี่หม่า', meaning: 'รหัสผ่าน (Wi-Fi)', cue: 'Wi-Fi密码是什么？ (รหัสไวไฟคืออะไร?)' },
      { id: 't2-v6', hanzi: '早餐', pinyin: 'zǎocān', thaiPhonetic: 'เจ่าชาน', meaning: 'อาหารเช้า', cue: '含早餐吗？ (รวมอาหารเช้าไหม?)' },
      { id: 't2-v7', hanzi: '寄存行李', pinyin: 'jìcún xíngli', thaiPhonetic: 'จี้ฉุน สิงหลี่', meaning: 'ฝากกระเป๋าเดินทาง', cue: 'มีประโยชน์มากหลังเช็กเอาต์แล้วอยากเดินเที่ยวต่อ' },
      { id: 't2-v8', hanzi: '空调', pinyin: 'kōngtiáo', thaiPhonetic: 'คงเถียว', meaning: 'แอร์ / เครื่องปรับอากาศ', cue: '空调坏了 (kōngtiáo huài le) = แอร์เสีย' },
    ],
    dialogue: [
      { speaker: 'A', role: 'คุณ', hanzi: '你好，我办理入住。我在网上预订了三晚。', pinyin: 'Nǐ hǎo, wǒ bànlǐ rùzhù. Wǒ zài wǎngshang yùdìng le sān wǎn.', thaiPhonetic: 'หนี ห่าว, หว่อ ปั้นหลี่ ยู่จู้. หว่อ ไจ้ หว่างซ่าง อวี้ติ้ง เลอ ซาน หวั่น.', meaning: 'สวัสดีครับ ผมมาเช็กอิน จองออนไลน์ไว้ 3 คืนครับ' },
      { speaker: 'B', role: 'ฟรอนต์', hanzi: '好的，请给我您的护照。含早餐，早上七点到十点。', pinyin: 'Hǎo de, qǐng gěi wǒ nín de hùzhào. Hán zǎocān, zǎoshang qī diǎn dào shí diǎn.', thaiPhonetic: 'ห่าว เตอ, ฉิ่ง เก่ย หว่อ หนิน เตอ ฮู่เจ้า. หาน เจ่าชาน, เจ่าซ่าง ชี เตี่ยน เต้า ซรือ เตี่ยน.', meaning: 'ได้ครับ ขอพาสปอร์ตด้วยครับ รวมอาหารเช้า เวลา 7 โมงถึง 10 โมงเช้าครับ' },
      { speaker: 'A', role: 'คุณ', hanzi: '请问Wi-Fi密码是多少？还有，退房后可以寄存行李吗？', pinyin: 'Qǐngwèn Wi-Fi mìmǎ shì duōshao? Háiyǒu, tuìfáng hòu kěyǐ jìcún xíngli ma?', thaiPhonetic: 'ฉิ่งเวิ่น ไวไฟ มี่หม่า ซื่อ ตัวเส่า? ไหโหย่ว, ทุ่ยฝาง โฮ่ว เข๋ออี่ จี้ฉุน สิงหลี่ มะ?', meaning: 'ขอถามหน่อย รหัส Wi-Fi คืออะไรครับ? แล้วหลังเช็กเอาต์ฝากกระเป๋าได้ไหมครับ?' },
      { speaker: 'B', role: 'ฟรอนต์', hanzi: '密码写在房卡套上。退房后可以免费寄存行李。', pinyin: 'Mìmǎ xiě zài fángkǎtào shàng. Tuìfáng hòu kěyǐ miǎnfèi jìcún xíngli.', thaiPhonetic: 'มี่หม่า เสี่ย ไจ้ ฝางข่าเท่าว ซ่าง. ทุ่ยฝาง โฮ่ว เข๋ออี่ เหมี่ยนเฟ่ย จี้ฉุน สิงหลี่.', meaning: 'รหัสเขียนอยู่บนซองคีย์การ์ดครับ หลังเช็กเอาต์ฝากกระเป๋าได้ฟรีเลยครับ' },
      { speaker: 'A', role: 'คุณ', hanzi: '太好了，谢谢！', pinyin: 'Tài hǎo le, xièxie!', thaiPhonetic: 'ไท่ ห่าว เลอ, เซี่ยะเซียะ!', meaning: 'เยี่ยมมากเลย ขอบคุณครับ!' },
    ],
    grammar: [
      {
        pattern: 'กริยา + 了 (le) = ทำเสร็จแล้ว / เกิดขึ้นแล้ว',
        explanation: 'วาง 了 หลังคำกริยาเพื่อบอกว่าการกระทำนั้นเกิดขึ้นแล้ว (คล้ายรูปอดีต แต่เน้นความสมบูรณ์ของเหตุการณ์)',
        examples: [
          { hanzi: '我预订了房间。', pinyin: 'Wǒ yùdìng le fángjiān.', meaning: 'ฉันจองห้องไว้แล้ว' },
          { hanzi: '空调坏了。', pinyin: 'Kōngtiáo huài le.', meaning: 'แอร์เสียแล้ว (บอกสถานะเปลี่ยน)' },
          { hanzi: '我已经退房了。', pinyin: 'Wǒ yǐjīng tuìfáng le.', meaning: 'ฉันเช็กเอาต์เรียบร้อยแล้ว' },
        ],
      },
      {
        pattern: '...后 (hòu) = หลังจาก... / ...前 (qián) = ก่อน...',
        explanation: 'วาง 后 หรือ 前 ไว้ "ข้างหลัง" เหตุการณ์หรือเวลา ต่างจากไทยที่วางไว้ข้างหน้า',
        examples: [
          { hanzi: '退房后可以寄存行李。', pinyin: 'Tuìfáng hòu kěyǐ jìcún xíngli.', meaning: 'หลังเช็กเอาต์สามารถฝากกระเป๋าได้' },
          { hanzi: '中午十二点前退房。', pinyin: 'Zhōngwǔ shí èr diǎn qián tuìfáng.', meaning: 'เช็กเอาต์ก่อนเที่ยง (12 นาฬิกา)' },
        ],
      },
    ],
    builders: [
      { meaning: 'ผมจองห้องพักไว้แล้วครับ', tokens: ['我', '预订了', '房间。'], answer: '我预订了房间。' },
      { meaning: 'รหัส Wi-Fi คืออะไรครับ?', tokens: ['Wi-Fi', '密码', '是', '什么？'], answer: 'Wi-Fi密码是什么？' },
      { meaning: 'หลังเช็กเอาต์ฝากกระเป๋าได้ไหมครับ?', tokens: ['退房后', '可以', '寄存行李', '吗？'], answer: '退房后可以寄存行李吗？' },
    ],
  },
  {
    id: 'travel-3',
    track: 'travel',
    order: 9,
    level: 'HSK 2 · ท่องเที่ยว',
    title: 'รถไฟความเร็วสูง รถไฟฟ้า และเปลี่ยนสาย',
    subtitle: 'ซื้อตั๋วรถไฟความเร็วสูง (高铁) ถามชานชาลา และเปลี่ยนสายรถไฟฟ้า',
    vocab: [
      { id: 't3-v1', hanzi: '高铁', pinyin: 'gāotiě', thaiPhonetic: 'เกาเถี่ย', meaning: 'รถไฟความเร็วสูง', cue: '高 (สูง/เร็ว) + 铁 (รางเหล็ก)' },
      { id: 't3-v2', hanzi: '票', pinyin: 'piào', thaiPhonetic: 'เพี่ยว', meaning: 'ตั๋ว', cue: '车票 (ตั๋วรถ), 机票 (ตั๋วเครื่องบิน), 门票 (ตั๋วเข้าชม)' },
      { id: 't3-v3', hanzi: '检票口', pinyin: 'jiǎnpiàokǒu', thaiPhonetic: 'เจี่ยนเพี่ยวโข่ว', meaning: 'ช่องตรวจตั๋ว (ชานชาลา)', cue: 'สำคัญมากในสถานีรถไฟจีน ต้องดูป้าย 检票口!' },
      { id: 't3-v4', hanzi: '换乘', pinyin: 'huànchéng', thaiPhonetic: 'ฮ่วนเฉิง', meaning: 'เปลี่ยนสาย / ต่อรถ', cue: 'เจอทุกสถานีรถไฟใต้ดินในจีน!' },
      { id: 't3-v5', hanzi: '号线', pinyin: 'hào xiàn', thaiPhonetic: 'ฮ่าว เซี่ยน', meaning: 'สายที่... (รถไฟฟ้า)', cue: '一号线 (สาย 1), 二号线 (สาย 2)' },
      { id: 't3-v6', hanzi: '几站', pinyin: 'jǐ zhàn', thaiPhonetic: 'จี่ จั้น', meaning: 'กี่สถานี', cue: '还有几站？ (อีกกี่สถานีจะถึง?)' },
      { id: 't3-v7', hanzi: '下车', pinyin: 'xiàchē', thaiPhonetic: 'เซี่ยเชอ', meaning: 'ลงรถ', cue: '上车 (ขึ้นรถ) ↔ 下车 (ลงรถ)' },
      { id: 't3-v8', hanzi: '出口', pinyin: 'chūkǒu', thaiPhonetic: 'ชรูโข่ว', meaning: 'ทางออก (Exit)', cue: '入口 (rùkǒu) = ทางเข้า' },
    ],
    dialogue: [
      { speaker: 'A', role: 'คุณ', hanzi: '你好，请问去杭州的高铁在哪儿检票？', pinyin: 'Nǐ hǎo, qǐngwèn qù Hángzhōu de gāotiě zài nǎr jiǎnpiào?', thaiPhonetic: 'หนี ห่าว, ฉิ่งเวิ่น ชวี่ หังโจว เตอ เกาเถี่ย ไจ้ หน่าเออร์ เจี่ยนเพี่ยว?', meaning: 'สวัสดีครับ ขอถามหน่อย รถไฟความเร็วสูงไปหังโจวตรวจตั๋วตรงไหนครับ?' },
      { speaker: 'B', role: 'เจ้าหน้าที่', hanzi: '在六号检票口，开车前十五分钟开始检票。', pinyin: 'Zài liù hào jiǎnpiàokǒu, kāichē qián shíwǔ fēnzhōng kāishǐ jiǎnpiào.', thaiPhonetic: 'ไจ้ ลิ่ว ฮ่าว เจี่ยนเพี่ยวโข่ว, ไคเชอ เฉียน ซรืออู่ เฟินจง ไคซรื่อ เจี่ยนเพี่ยว.', meaning: 'ที่ช่องตรวจตั๋วหมายเลข 6 ครับ เริ่มเปิดตรวจตั๋วก่อนรถออก 15 นาที' },
      { speaker: 'A', role: 'คุณ (บนรถไฟฟ้า)', hanzi: '请问，去外滩要坐几号线？', pinyin: 'Qǐngwèn, qù Wàitān yào zuò jǐ hào xiàn?', thaiPhonetic: 'ฉิ่งเวิ่น, ชวี่ ไว่ทาน เย่า จั้ว จี่ ฮ่าว เซี่ยน?', meaning: 'ขอถามหน่อยครับ ไปเดอะบันด์ต้องนั่งสายอะไรครับ?' },
      { speaker: 'B', role: 'ผู้โดยสาร', hanzi: '坐二号线，坐三站，在南京东路站下车。', pinyin: 'Zuò èr hào xiàn, zuò sān zhàn, zài Nánjīng Dōnglù zhàn xiàchē.', thaiPhonetic: 'จั้ว เอ้อร์ ฮ่าว เซี่ยน, จั้ว ซาน จั้น, ไจ้ หนานจิง ตงลู่ จั้น เซี่ยเชอ.', meaning: 'นั่งสาย 2 ไป 3 สถานี แล้วลงที่สถานีหนานจิงตงลู่ครับ' },
      { speaker: 'A', role: 'คุณ', hanzi: '需要换乘吗？', pinyin: 'Xūyào huànchéng ma?', thaiPhonetic: 'ซวีเย่า ฮ่วนเฉิง มะ?', meaning: 'ต้องเปลี่ยนสายไหมครับ?' },
      { speaker: 'B', role: 'ผู้โดยสาร', hanzi: '不用换乘，直达，从二号出口出去就行。', pinyin: 'Búyòng huànchéng, zhídá, cóng èr hào chūkǒu chūqù jiù xíng.', thaiPhonetic: 'ปู๋ย่ง ฮ่วนเฉิง, จรื๋อต๋า, ฉง เอ้อร์ ฮ่าว ชรูโข่ว ชรูชวี่ จิ้ว สิง.', meaning: 'ไม่ต้องเปลี่ยนสายครับ ถึงตรงเลย ออกทางออก 2 ก็ได้แล้ว' },
    ],
    grammar: [
      {
        pattern: '不用 (búyòng) = ไม่ต้อง / ไม่จำเป็นต้อง',
        explanation: 'สุภาพและใช้บ่อยมากเวลาปฏิเสธแบบนุ่มนวล เช่น 不用谢 (ไม่ต้องขอบคุณ), 不用换乘 (ไม่ต้องเปลี่ยนสาย)',
        examples: [
          { hanzi: '不用换乘。', pinyin: 'Búyòng huànchéng.', meaning: 'ไม่ต้องเปลี่ยนสาย' },
          { hanzi: '不用谢！', pinyin: 'Búyòng xiè!', meaning: 'ไม่ต้องขอบคุณเลย!' },
        ],
      },
      {
        pattern: '...就行 (jiù xíng) / ...就可以 (jiù kěyǐ) = แค่...ก็ใช้ได้แล้ว',
        explanation: 'ใช้บอกวิธีง่ายๆ ที่ทำแล้วจบเลย คนจีนพูดติดปากทุกวัน!',
        examples: [
          { hanzi: '刷护照就行。', pinyin: 'Shuā hùzhào jiù xíng.', meaning: 'แค่แตะพาสปอร์ตก็ได้แล้ว' },
          { hanzi: '坐三站就行。', pinyin: 'Zuò sān zhàn jiù xíng.', meaning: 'นั่งไป 3 สถานีก็ถึงแล้ว' },
        ],
      },
    ],
    builders: [
      { meaning: 'ต้องเปลี่ยนสายไหมครับ?', tokens: ['需要', '换乘', '吗？'], answer: '需要换乘吗？' },
      { meaning: 'อีกกี่สถานีจะถึงครับ?', tokens: ['还有', '几站', '到？'], answer: '还有几站到？' },
      { meaning: 'ออกทางออกหมายเลข 2 ก็ได้แล้ว', tokens: ['从', '二号出口', '出去', '就行。'], answer: '从二号出口出去就行。' },
    ],
  },
  {
    id: 'travel-4',
    track: 'travel',
    order: 10,
    level: 'HSK 2 · ท่องเที่ยว',
    title: 'เที่ยวสถานที่ ถ่ายรูป และขอความช่วยเหลือ',
    subtitle: 'ซื้อตั๋วเข้าชม ขอให้คนช่วยถ่ายรูป และบอกเมื่อหลงทางหรือฟังไม่ทัน',
    vocab: [
      { id: 't4-v1', hanzi: '门票', pinyin: 'ménpiào', thaiPhonetic: 'เหมินเพี่ยว', meaning: 'ตั๋วเข้าชมสถานที่', cue: '门 (ประตู) + 票 (ตั๋ว)' },
      { id: 't4-v2', hanzi: '拍照', pinyin: 'pāizhào', thaiPhonetic: 'ไพเจ้า', meaning: 'ถ่ายรูป', cue: '拍 (扌 มือ กดชัตเตอร์) + 照 (รูปถ่าย)' },
      { id: 't4-v3', hanzi: '帮忙', pinyin: 'bāngmáng', thaiPhonetic: 'ปังหมาง', meaning: 'ช่วยเหลือ', cue: '麻烦你帮我... (รบกวนช่วยฉัน...)' },
      { id: 't4-v4', hanzi: '听不懂', pinyin: 'tīng bù dǒng', thaiPhonetic: 'ทิง ปู้ ต่ง', meaning: 'ฟังไม่เข้าใจ', cue: 'ประโยคช่วยชีวิตอันดับ 1 ของผู้เรียนใหม่!' },
      { id: 't4-v5', hanzi: '慢一点', pinyin: 'màn yìdiǎn', thaiPhonetic: 'มั่น อี้เตี่ยน', meaning: 'ช้าลงหน่อย', cue: '请说慢一点 (กรุณาพูดช้าลงหน่อยครับ)' },
      { id: 't4-v6', hanzi: '再说一遍', pinyin: 'zài shuō yíbiàn', thaiPhonetic: 'ไจ้ ซรัว อี๋เปี้ยน', meaning: 'พูดอีกครั้งได้ไหม', cue: '遍 (biàn) = รอบ (ตั้งแต่ต้นจนจบ)' },
      { id: 't4-v7', hanzi: '迷路', pinyin: 'mílù', thaiPhonetic: 'หมีลู่', meaning: 'หลงทาง', cue: '我迷路了 (ผมหลงทางแล้วครับ)' },
      { id: 't4-v8', hanzi: '好看 / 漂亮', pinyin: 'hǎokàn / piàoliang', thaiPhonetic: 'ห่าวคั่น / เพี่ยวเลี่ยง', meaning: 'สวย / ดูดี', cue: '这里太好看了！ (ที่นี่สวยมากเลย!)' },
    ],
    dialogue: [
      { speaker: 'A', role: 'คุณ', hanzi: '不好意思，请问能帮我拍张照吗？', pinyin: 'Bù hǎoyìsi, qǐngwèn néng bāng wǒ pāi zhāng zhào ma?', thaiPhonetic: 'ปู้ ห่าวอี้ซือ, ฉิ่งเวิ่น เหนิง ปัง หว่อ ไพ จัง เจ้า มะ?', meaning: 'ขอโทษนะครับ รบกวนช่วยถ่ายรูปให้ผมสักรูปได้ไหมครับ?' },
      { speaker: 'B', role: 'นักท่องเที่ยว', hanzi: '当然可以！站这里光线最好看。一、二、三！', pinyin: 'Dāngrán kěyǐ! Zhàn zhèlǐ guāngxiàn zuì hǎokàn. Yī, èr, sān!', thaiPhonetic: 'ตังหราน เข๋ออี่! จั้น เจ้อหลี่ กวางเซี่ยน จุ้ย ห่าวคั่น. อี, เอ้อร์, ซาน!', meaning: 'ได้แน่นอนครับ! ยืนตรงนี้แสงสวยที่สุด หนึ่ง สอง สาม!' },
      { speaker: 'A', role: 'คุณ', hanzi: '拍得真好看，谢谢你！', pinyin: 'Pāi de zhēn hǎokàn, xièxie nǐ!', thaiPhonetic: 'ไพ เตอ เจิน ห่าวคั่น, เซี่ยะเซียะ หนี่!', meaning: 'ถ่ายสวยมากเลยครับ ขอบคุณนะ!' },
      { speaker: 'A', role: 'คุณ (เมื่อฟังไม่ทัน)', hanzi: '不好意思，我中文不太好，听不太懂。请说慢一点可以吗？', pinyin: 'Bù hǎoyìsi, wǒ Zhōngwén bú tài hǎo, tīng bú tài dǒng. Qǐng shuō màn yìdiǎn kěyǐ ma?', thaiPhonetic: 'ปู้ ห่าวอี้ซือ, หว่อ จงเหวิน ปู๋ ไท่ ห่าว, ทิง ปู๋ ไท่ ต่ง. ฉิ่ง ซรัว มั่น อี้เตี่ยน เข๋ออี่ มะ?', meaning: 'ขอโทษนะครับ ภาษาจีนผมยังไม่ค่อยเก่ง ฟังไม่ค่อยเข้าใจ รบกวนพูดช้าลงหน่อยได้ไหมครับ?' },
      { speaker: 'B', role: 'คนจีน', hanzi: '没关系，你说得已经很不错了！我慢慢说。', pinyin: 'Méi guānxi, nǐ shuō de yǐjīng hěn búcuò le! Wǒ mànman shuō.', thaiPhonetic: 'เหมย กวานซิ, หนี่ ซรัว เตอ อี่จิง เหิ่น ปู๋ชั่ว เลอ! หว่อ มั่นมัน ซรัว.', meaning: 'ไม่เป็นไรเลย คุณพูดได้ดีมากแล้ว! เดี๋ยวฉันพูดช้าๆ นะ' },
    ],
    grammar: [
      {
        pattern: '不好意思 (bù hǎoyìsi) = ขอโทษนะครับ / รบกวนหน่อย (แบบสุภาพ ไม่เป็นทางการเท่า 对不起)',
        explanation: 'ใช้บ่อยที่สุดในชีวิตประจำวันเวลาจะทักคนแปลกหน้า ขอทาง หรือขอความช่วยเหลือ',
        examples: [
          { hanzi: '不好意思，借过一下。', pinyin: 'Bù hǎoyìsi, jièguò yíxià.', meaning: 'ขอโทษครับ ขอทางหน่อยครับ' },
          { hanzi: '不好意思，请问门票在哪儿买？', pinyin: 'Bù hǎoyìsi, qǐngwèn ménpiào zài nǎr mǎi?', meaning: 'ขอโทษครับ ขอถามหน่อยตั๋วเข้าชมซื้อตรงไหนครับ?' },
        ],
      },
      {
        pattern: 'กริยา + 得 (de) + คำชม (บอกระดับว่าทำได้ดีแค่ไหน)',
        explanation: 'ใช้ชมการกระทำ เช่น พูดเก่ง ถ่ายสวย ทำอร่อย ต้องมี 得 คั่นระหว่างกริยากับคำขยาย!',
        examples: [
          { hanzi: '拍得真好看！', pinyin: 'Pāi de zhēn hǎokàn!', meaning: 'ถ่ายออกมาสวยจริงๆ!' },
          { hanzi: '你说得很好！', pinyin: 'Nǐ shuō de hěn hǎo!', meaning: 'คุณพูดได้ดีมาก!' },
        ],
      },
    ],
    builders: [
      { meaning: 'ขอโทษครับ ช่วยถ่ายรูปให้ผมหน่อยได้ไหม?', tokens: ['不好意思，', '能帮我', '拍张照', '吗？'], answer: '不好意思，能帮我拍张照吗？' },
      { meaning: 'กรุณาพูดช้าลงหน่อยได้ไหมครับ?', tokens: ['请', '说', '慢一点', '可以吗？'], answer: '请说慢一点可以吗？' },
      { meaning: 'ภาษาจีนผมยังไม่ค่อยดี ฟังไม่เข้าใจครับ', tokens: ['我中文', '不太好，', '听不懂。'], answer: '我中文不太好，听不懂。' },
    ],
  },
  {
    id: 'travel-5',
    track: 'travel',
    order: 11,
    level: 'HSK 2 · จำเป็นยามฉุกเฉิน',
    title: 'เหตุฉุกเฉิน ร้านขายยา และอาการป่วย',
    subtitle: 'บอกอาการไม่สบาย ซื้อยาในร้านขายยา และขอความช่วยเหลือเมื่อของหาย',
    vocab: [
      { id: 't5-v1', hanzi: '不舒服', pinyin: 'bù shūfu', thaiPhonetic: 'ปู้ ซรูฟุ', meaning: 'ไม่สบาย / รู้สึกไม่ค่อยดี', cue: '我有点不舒服 (ฉันรู้สึกไม่ค่อยสบาย)' },
      { id: 't5-v2', hanzi: '感冒 / 发烧', pinyin: 'gǎnmào / fāshāo', thaiPhonetic: 'ก่านเม่า / ฟาเซา', meaning: 'เป็นหวัด / มีไข้', cue: '发烧 = เกิดความร้อน (เผา/烧)' },
      { id: 't5-v3', hanzi: '头疼 / 肚子疼', pinyin: 'tóuténg / dùziténg', thaiPhonetic: 'โถวเถิง / ตู้จึเถิง', meaning: 'ปวดหัว / ปวดท้อง', cue: 'อวัยวะ + 疼 (téng) = ปวดตรงนั้น!' },
      { id: 't5-v4', hanzi: '药店', pinyin: 'yàodiàn', thaiPhonetic: 'เย่าเตี้ยน', meaning: 'ร้านขายยา', cue: '药 (ยา มี 艹 สมุนไพรข้างบน) + 店 (ร้าน)' },
      { id: 't5-v5', hanzi: '医院', pinyin: 'yīyuàn', thaiPhonetic: 'อีเยวี่ยน', meaning: 'โรงพยาบาล', cue: '医生 (yīshēng) = คุณหมอ' },
      { id: 't5-v6', hanzi: '过敏', pinyin: 'guòmǐn', thaiPhonetic: 'กั้วหมิ่น', meaning: 'แพ้ (อาหาร/ยา)', cue: '我对海鲜过敏 (ฉันแพ้อาหารทะเล) สำคัญมาก!' },
      { id: 't5-v7', hanzi: '丢了', pinyin: 'diū le', thaiPhonetic: 'ติว เลอ', meaning: 'หายไปแล้ว', cue: '我的手机丢了 (มือถือฉันหายไปแล้ว)' },
      { id: 't5-v8', hanzi: '警察', pinyin: 'jǐngchá', thaiPhonetic: 'จิ่งฉา', meaning: 'ตำรวจ', cue: 'เบอร์ฉุกเฉินในจีน: ตำรวจ 110, รถพยาบาล 120' },
    ],
    dialogue: [
      { speaker: 'A', role: 'คุณ', hanzi: '你好，我有点感冒，还有点发烧，想买感冒药。', pinyin: 'Nǐ hǎo, wǒ yǒudiǎn gǎnmào, hái yǒudiǎn fāshāo, xiǎng mǎi gǎnmàoyào.', thaiPhonetic: 'หนี ห่าว, หว่อ โหยวเตี่ยน ก่านเม่า, ไห โหยวเตี่ยน ฟาเซา, เสี่ยง ใหม่ ก่านเม่าเย่า.', meaning: 'สวัสดีครับ ผมเป็นหวัดนิดหน่อยแล้วก็มีไข้นิดๆ อยากซื้อยาแก้หวัดครับ' },
      { speaker: 'B', role: 'เภสัชกร', hanzi: '请问你对什么药过敏吗？', pinyin: 'Qǐngwèn nǐ duì shénme yào guòmǐn ma?', thaiPhonetic: 'ฉิ่งเวิ่น หนี่ ตุ้ย เสินเมอ เย่า กั้วหมิ่น มะ?', meaning: 'ไม่ทราบว่าคุณแพ้ยาอะไรไหมครับ?' },
      { speaker: 'A', role: 'คุณ', hanzi: '不过敏。这个药怎么吃？', pinyin: 'Bú guòmǐn. Zhège yào zěnme chī?', thaiPhonetic: 'ปู๋ กั้วหมิ่น. เจ้อเกอะ เย่า เจิ่นเมอ ชรือ?', meaning: 'ไม่แพ้ครับ ยานี้กินยังไงครับ?' },
      { speaker: 'B', role: 'เภสัชกร', hanzi: '一天三次，饭后吃，每次两片。多喝热水，早点休息。', pinyin: 'Yì tiān sān cì, fànhòu chī, měi cì liǎng piàn. Duō hē rèshuǐ, zǎodiǎn xiūxi.', thaiPhonetic: 'อี้ เทียน ซาน ชื่อ, ฟั่นโฮ่ว ชรือ, เหม่ย ชื่อ เหลี่ยง เพี่ยน. ตัว เฮอ เย่อะสุ่ย, เจ่าเตี่ยน ซิวสิ.', meaning: 'วันละ 3 ครั้ง กินหลังอาหาร ครั้งละ 2 เม็ด ดื่มน้ำร้อนเยอะๆ แล้วพักผ่อนเร็วๆ นะครับ' },
      { speaker: 'A', role: 'คุณ', hanzi: '明白了，非常感谢！', pinyin: 'Míngbai le, fēicháng gǎnxiè!', thaiPhonetic: 'หมิงไป่ เลอ, เฟยฉาง ก่านเซี่ยะ!', meaning: 'เข้าใจแล้วครับ ขอบคุณมากๆ ครับ!' },
    ],
    grammar: [
      {
        pattern: '对 (duì) + สิ่งที่แพ้ + 过敏 (guòmǐn)',
        explanation: 'ใช้บอกอาการแพ้อาหารหรือแพ้ยา (จำเป็นมากเวลาไปทานอาหารหรือซื้อยาที่จีน)',
        examples: [
          { hanzi: '我对花生过敏。', pinyin: 'Wǒ duì huāshēng guòmǐn.', meaning: 'ฉันแพ้ถั่วลิสง' },
          { hanzi: '我对海鲜不过敏。', pinyin: 'Wǒ duì hǎixiān bú guòmǐn.', meaning: 'ฉันไม่แพ้อาหารทะเล' },
        ],
      },
      {
        pattern: '多 (duō) + กริยา = ทำ...ให้เยอะๆ หน่อย',
        explanation: 'ใช้ให้คำแนะนำด้วยความห่วงใย เช่น 多喝水 (ดื่มน้ำเยอะๆ), 多休息 (พักผ่อนเยอะๆ)',
        examples: [
          { hanzi: '多喝热水。', pinyin: 'Duō hē rèshuǐ.', meaning: 'ดื่มน้ำร้อนเยอะๆ (ประโยคฮิตติดปากคนจีน!)' },
          { hanzi: '多穿点衣服。', pinyin: 'Duō chuān diǎn yīfu.', meaning: 'ใส่เสื้อผ้าหนาๆ หน่อย' },
        ],
      },
    ],
    builders: [
      { meaning: 'ผมรู้สึกไม่ค่อยสบาย ปวดท้องครับ', tokens: ['我', '有点不舒服，', '肚子疼。'], answer: '我有点不舒服，肚子疼。' },
      { meaning: 'ยานี้กินยังไงครับ?', tokens: ['这个药', '怎么', '吃？'], answer: '这个药怎么吃？' },
      { meaning: 'ฉันแพ้อาหารทะเลค่ะ', tokens: ['我', '对海鲜', '过敏。'], answer: '我对海鲜过敏。' },
    ],
  },
];
