export type LevelKey = 'k2' | 'p34' | 'p56';
export type ChoiceKey = 'A' | 'B';
export type TeamKey = 'A' | 'B';

export type VisualSpec =
  | { kind: 'thaiFlag' }
  | { kind: 'laoFlag' }
  | { kind: 'goldenShower' }
  | { kind: 'champaFlower' }
  | { kind: 'emoji'; value: string; sub?: string }
  | { kind: 'currency'; sym: string; code: string; bgClass: string };

export interface QuizOption {
  label: string;
  visual: VisualSpec;
}

export interface QuizQuestion {
  q: string;
  a: QuizOption;
  b: QuizOption;
  correct: ChoiceKey;
  explain: string;
}

export interface LevelBank {
  key: LevelKey;
  label: string;
  subtitle: string;
  icon: string;
  accent: 'sky' | 'amber' | 'rose';
  questions: QuizQuestion[];
}

export const QUESTION_BANK: Record<LevelKey, LevelBank> = {
  k2: {
    key: 'k2',
    label: 'อนุบาล – ป.2',
    subtitle: 'ธงชาติ ดอกไม้ คำทักทาย',
    icon: '🐣',
    accent: 'sky',
    questions: [
      { q: 'ข้อใดคือ "ธงชาติประเทศไทย"?', a: { label: 'ธงไตรรงค์', visual: { kind: 'thaiFlag' } }, b: { label: 'ธงวงกลมขาว', visual: { kind: 'laoFlag' } }, correct: 'A', explain: 'ธงชาติไทยมี 3 สี แดง ขาว น้ำเงิน' },
      { q: 'ข้อใดคือ "ดอกจำปา" ดอกไม้ประจำชาติลาว?', a: { label: 'ดอกราชพฤกษ์', visual: { kind: 'goldenShower' } }, b: { label: 'ดอกจำปา', visual: { kind: 'champaFlower' } }, correct: 'B', explain: 'ดอกจำปา (ลีลาวดี) เป็นดอกไม้ประจำชาติลาว' },
      { q: 'คำทักทายของชาว สปป. ลาว คือข้อใด?', a: { label: 'สวัสดี', visual: { kind: 'emoji', value: '🙏', sub: 'ไทย' } }, b: { label: 'สบายดี', visual: { kind: 'emoji', value: '😊', sub: 'ลาว' } }, correct: 'B', explain: 'ชาวลาวทักทายกันว่า "สบายดี"' },
      { q: 'ข้อใดคือ "ธงชาติ สปป. ลาว"?', a: { label: 'ธงวงกลมขาว', visual: { kind: 'laoFlag' } }, b: { label: 'ธงไตรรงค์', visual: { kind: 'thaiFlag' } }, correct: 'A', explain: 'ธงชาติลาวมีวงกลมสีขาวแทนดวงจันทร์เหนือแม่น้ำโขง' },
      { q: 'สัตว์ประจำชาติของประเทศไทยคือตัวอะไร?', a: { label: 'ช้างไทย', visual: { kind: 'emoji', value: '🐘' } }, b: { label: 'น้องแมว', visual: { kind: 'emoji', value: '🐱' } }, correct: 'A', explain: 'ช้างไทยเป็นสัตว์คู่บ้านคู่เมืองของไทย' },
      { q: 'ดอกไม้ประจำชาติไทยสีเหลืองสดใสคือดอกอะไร?', a: { label: 'ดอกจำปา', visual: { kind: 'champaFlower' } }, b: { label: 'ดอกราชพฤกษ์', visual: { kind: 'goldenShower' } }, correct: 'B', explain: 'ดอกราชพฤกษ์ (ดอกคูน) เป็นดอกไม้ประจำชาติไทย' },
      { q: 'คำว่า "ขอบใจ" ในภาษาลาวแปลว่าอะไร?', a: { label: 'ขอบคุณ', visual: { kind: 'emoji', value: '🙏' } }, b: { label: 'ลาก่อน', visual: { kind: 'emoji', value: '👋' } }, correct: 'A', explain: 'คำว่า "ขอบใจ" แปลว่า ขอบคุณ' },
      { q: 'ผลไม้สีเหลืองหอมหวานยอดนิยมของทั้งไทยและลาวคือ?', a: { label: 'มะม่วง (หมากม่วง)', visual: { kind: 'emoji', value: '🥭' } }, b: { label: 'แอปเปิล', visual: { kind: 'emoji', value: '🍎' } }, correct: 'A', explain: 'มะม่วงภาษาลาวเรียกว่า "หมากม่วง"' },
      { q: 'ประเทศไทยและลาวอยู่ใกล้กัน โดยมีอะไรไหลผ่านกลาง?', a: { label: 'แม่น้ำโขง', visual: { kind: 'emoji', value: '🌊' } }, b: { label: 'ภูเขาหิมะ', visual: { kind: 'emoji', value: '🏔️' } }, correct: 'A', explain: 'แม่น้ำโขงไหลผ่านกั้นพรมแดนไทยและลาว' },
      { q: 'อาหารที่เป็นเอกลักษณ์คู่กันของคนไทย–ลาวคือ?', a: { label: 'ข้าวเหนียว', visual: { kind: 'emoji', value: '🍚' } }, b: { label: 'พิซซ่า', visual: { kind: 'emoji', value: '🍕' } }, correct: 'A', explain: 'ข้าวเหนียวเป็นอาหารหลักร่วมกันของทั้งสองฝั่งโขง' },
    ],
  },
  p34: {
    key: 'p34',
    label: 'ป.3 – ป.4',
    subtitle: 'อาหาร สถานที่ คำศัพท์ร่วม',
    icon: '🌟',
    accent: 'amber',
    questions: [
      { q: 'อาหารขึ้นชื่อของไทยที่มีรสเปรี้ยวเผ็ดและมีกุ้งคือ?', a: { label: 'ต้มยำกุ้ง', visual: { kind: 'emoji', value: '🍲', sub: 'ไทย' } }, b: { label: 'ซุบหน่อไม้', visual: { kind: 'emoji', value: '🥗', sub: 'ลาว' } }, correct: 'A', explain: 'ต้มยำกุ้งเป็นอาหารไทยที่โด่งดังทั่วโลก' },
      { q: 'ข้อใดคือ "พระธาตุหลวง" สถานที่สำคัญของ สปป. ลาว?', a: { label: 'วัดพระแก้ว', visual: { kind: 'emoji', value: '🏯', sub: 'ไทย' } }, b: { label: 'พระธาตุหลวง', visual: { kind: 'emoji', value: '🛕', sub: 'เวียงจันทน์' } }, correct: 'B', explain: 'พระธาตุหลวงตั้งอยู่ที่นครหลวงเวียงจันทน์' },
      { q: 'เมืองหลวงของ สปป. ลาว มีชื่อว่าอะไร?', a: { label: 'กรุงเทพมหานคร', visual: { kind: 'emoji', value: '🏙️' } }, b: { label: 'นครหลวงเวียงจันทน์', visual: { kind: 'emoji', value: '🌆' } }, correct: 'B', explain: 'เวียงจันทน์เป็นเมืองหลวงของ สปป. ลาว' },
      { q: 'คำว่า "หมากหุ่ง" ในภาษาลาว ตรงกับผลไม้อะไร?', a: { label: 'มะละกอ', visual: { kind: 'emoji', value: '🍈' } }, b: { label: 'มะพร้าว', visual: { kind: 'emoji', value: '🥥' } }, correct: 'A', explain: 'ส้มตำในภาษาลาวเรียกว่า "ตำหมากหุ่ง"' },
      { q: 'เครื่องดนตรีพื้นบ้านที่นิยมเป่าทั้งฝั่งไทยและลาวคือ?', a: { label: 'แคน', visual: { kind: 'emoji', value: '🎶' } }, b: { label: 'เปียโน', visual: { kind: 'emoji', value: '🎹' } }, correct: 'A', explain: 'แคนเป็นเครื่องดนตรีพื้นบ้านลุ่มน้ำโขง' },
      { q: 'ประเพณีเล่นน้ำปีใหม่ไทยในเดือนเมษายนคืออะไร?', a: { label: 'สงกรานต์', visual: { kind: 'emoji', value: '💦' } }, b: { label: 'ลอยกระทง', visual: { kind: 'emoji', value: '🪔' } }, correct: 'A', explain: 'สงกรานต์ (ฝั่งลาวเรียกปีใหม่ลาว)' },
      { q: 'สกุลเงินของประเทศไทยคือข้อใด?', a: { label: 'บาท (฿)', visual: { kind: 'currency', sym: '฿', code: 'THB', bgClass: 'bg-sky-500' } }, b: { label: 'กีบ (₭)', visual: { kind: 'currency', sym: '₭', code: 'LAK', bgClass: 'bg-rose-500' } }, correct: 'A', explain: 'ประเทศไทยใช้สกุลเงินบาท' },
      { q: 'สะพานมิตรภาพไทย–ลาว แห่งแรกอยู่ที่จังหวัดใด?', a: { label: 'หนองคาย', visual: { kind: 'emoji', value: '🌉' } }, b: { label: 'เชียงราย', visual: { kind: 'emoji', value: '⛰️' } }, correct: 'A', explain: 'เชื่อม จ.หนองคาย กับนครหลวงเวียงจันทน์' },
      { q: 'เมืองมรดกโลกของลาวที่มีการตักบาตรข้าวเหนียวคือ?', a: { label: 'หลวงพระบาง', visual: { kind: 'emoji', value: '🛕' } }, b: { label: 'ปากเซ', visual: { kind: 'emoji', value: '🌿' } }, correct: 'A', explain: 'หลวงพระบางเป็นเมืองมรดกโลกทางวัฒนธรรม' },
      { q: 'ประเทศใดอยู่ติดกับประเทศไทยทางทิศตะวันออกเฉียงเหนือ?', a: { label: 'สปป. ลาว', visual: { kind: 'laoFlag' } }, b: { label: 'สิงคโปร์', visual: { kind: 'emoji', value: '🦁' } }, correct: 'A', explain: 'สปป. ลาว มีพรมแดนติดภาคเหนือและอีสานของไทย' },
    ],
  },
  p56: {
    key: 'p56',
    label: 'ป.5 – ป.6',
    subtitle: 'สกุลเงิน แม่น้ำโขง อาเซียน',
    icon: '🚀',
    accent: 'rose',
    questions: [
      { q: 'ข้อใดคือสกุลเงินประจำชาติของ สปป. ลาว?', a: { label: 'บาท (THB)', visual: { kind: 'currency', sym: '฿', code: 'BAHT', bgClass: 'bg-sky-500' } }, b: { label: 'กีบ (LAK)', visual: { kind: 'currency', sym: '₭', code: 'KIP', bgClass: 'bg-rose-500' } }, correct: 'B', explain: 'สปป. ลาว ใช้สกุลเงิน "กีบ (₭)"' },
      { q: 'ในอดีตดินแดน สปป. ลาว เคยชื่ออาณาจักรอะไร?', a: { label: 'อาณาจักรล้านช้าง', visual: { kind: 'emoji', value: '🐘', sub: 'ล้านช้าง' } }, b: { label: 'อาณาจักรศรีวิชัย', visual: { kind: 'emoji', value: '⛵', sub: 'ศรีวิชัย' } }, correct: 'A', explain: 'อาณาจักรล้านช้างเป็นรากเหง้าทางประวัติศาสตร์ลาว' },
      { q: 'สปป. ลาว มีลักษณะภูมิประเทศพิเศษอย่างไรในอาเซียน?', a: { label: 'ไม่มีทางออกทะเล', visual: { kind: 'emoji', value: '⛰️', sub: 'Landlocked' } }, b: { label: 'เป็นเกาะกลางทะเล', visual: { kind: 'emoji', value: '🏝️', sub: 'Island' } }, correct: 'A', explain: 'ลาวเป็นประเทศเดียวในอาเซียนที่ไม่มีทางออกทะเล' },
      { q: 'สัญลักษณ์รวงข้าวตรงกลางธงอาเซียนมีกี่ต้น?', a: { label: '10 ต้น', visual: { kind: 'emoji', value: '🌾', sub: '10 ประเทศ' } }, b: { label: '5 ต้น', visual: { kind: 'emoji', value: '🌿', sub: '5 ประเทศ' } }, correct: 'A', explain: 'รวงข้าว 10 ต้นหมายถึงประเทศสมาชิกอาเซียน' },
      { q: 'แม่น้ำสายสำคัญที่เชื่อมโยงเศรษฐกิจไทย–ลาวคือ?', a: { label: 'แม่น้ำเจ้าพระยา', visual: { kind: 'emoji', value: '🌊', sub: 'เจ้าพระยา' } }, b: { label: 'แม่น้ำโขง', visual: { kind: 'emoji', value: '🌊', sub: 'แม่น้ำโขง' } }, correct: 'B', explain: 'แม่น้ำโขงเป็นสายน้ำแห่งมิตรภาพและเศรษฐกิจ' },
      { q: 'สะพานมิตรภาพไทย–ลาว แห่งที่ 1 เชื่อมหนองคายกับเมืองใด?', a: { label: 'เวียงจันทน์', visual: { kind: 'emoji', value: '🌉' } }, b: { label: 'หลวงพระบาง', visual: { kind: 'emoji', value: '⛰️' } }, correct: 'A', explain: 'เชื่อม จ.หนองคาย กับนครหลวงเวียงจันทน์' },
      { q: 'คำขวัญอาเซียน "One Vision, One Identity, One Community" แปลว่า?', a: { label: 'หนึ่งวิสัยทัศน์ฯ', visual: { kind: 'emoji', value: '🤝' } }, b: { label: 'หนึ่งประเทศหนึ่งสกุลเงิน', visual: { kind: 'emoji', value: '💰' } }, correct: 'A', explain: 'หนึ่งวิสัยทัศน์ หนึ่งเอกลักษณ์ หนึ่งประชาคม' },
      { q: 'แหล่งมรดกโลกของไทยในภาคตะวันออกเฉียงเหนือตอนบนคือ?', a: { label: 'บ้านเชียง', visual: { kind: 'emoji', value: '🏺' } }, b: { label: 'สุโขทัย', visual: { kind: 'emoji', value: '🛕' } }, correct: 'A', explain: 'บ้านเชียง จ.อุดรธานี เป็นแหล่งโบราณคดีมรดกโลก' },
      { q: 'อาหารและวัฒนธรรมใดสะท้อนสายสัมพันธ์สองฝั่งโขงชัดเจนที่สุด?', a: { label: 'ข้าวเหนียว ส้มตำ หมอลำ', visual: { kind: 'emoji', value: '🎶' } }, b: { label: 'ซูชิ ราเมน', visual: { kind: 'emoji', value: '🍣' } }, correct: 'A', explain: 'วัฒนธรรมลุ่มน้ำโขงมีความคล้ายคลึงกันมาก' },
      { q: 'การร่วมกันดูแลแม่น้ำโขงตรงกับเสาหลักอาเซียนด้านใด?', a: { label: 'สังคมและวัฒนธรรม', visual: { kind: 'emoji', value: '🌱' } }, b: { label: 'การทหาร', visual: { kind: 'emoji', value: '🛡️' } }, correct: 'A', explain: 'สิ่งแวดล้อมอยู่ในเสาหลักสังคมและวัฒนธรรม' },
    ],
  },
};

export const LEVEL_ORDER: LevelKey[] = ['k2', 'p34', 'p56'];
