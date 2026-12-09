export type MaterialId =
  | "al6061"
  | "al7075"
  | "ss304"
  | "ss316"
  | "s45c"
  | "brass"
  | "ti6al4v"
  | "pom"
  | "pa6"
  | "peek";

export type MaterialGroup = "aluminum" | "steel" | "stainless" | "copper" | "titanium" | "plastic";

export interface Material {
  id: MaterialId;
  name: string;
  group: MaterialGroup;
  /** g/cm3 */
  density: number;
  /** THB per kg of bar / plate stock */
  pricePerKg: number;
  /** roughing material-removal rate on a typical job-shop machine, cm3/min */
  roughingMrrCm3PerMin: number;
  /** finishing pass coverage, cm2 of part surface per minute */
  finishingCm2PerMin: number;
  /** recommended cutting speed for carbide tooling, m/min (feeds & speeds tool) */
  cuttingSpeedMPerMin: number;
  /** recommended chip load per tooth for a ~10mm carbide end mill, mm */
  chipLoadMm: number;
  notes: string;
  notesTh: string;
}

export const MATERIALS: Record<MaterialId, Material> = {
  al6061: {
    id: "al6061",
    name: "Aluminum 6061-T6",
    group: "aluminum",
    density: 2.7,
    pricePerKg: 160,
    roughingMrrCm3PerMin: 30,
    finishingCm2PerMin: 30,
    cuttingSpeedMPerMin: 300,
    chipLoadMm: 0.08,
    notes: "The default choice: light, machines fast, anodizes well.",
    notesTh: "ตัวเลือกมาตรฐาน น้ำหนักเบา กัดได้เร็ว ชุบอโนไดซ์ได้สวย",
  },
  al7075: {
    id: "al7075",
    name: "Aluminum 7075-T6",
    group: "aluminum",
    density: 2.81,
    pricePerKg: 320,
    roughingMrrCm3PerMin: 26,
    finishingCm2PerMin: 27,
    cuttingSpeedMPerMin: 250,
    chipLoadMm: 0.07,
    notes: "Near-steel strength at a third of the weight; aerospace and drone frames.",
    notesTh: "แข็งแรงใกล้เหล็กแต่หนักแค่หนึ่งในสาม ใช้ในงานอากาศยานและโครงโดรน",
  },
  ss304: {
    id: "ss304",
    name: "Stainless Steel 304",
    group: "stainless",
    density: 8.0,
    pricePerKg: 140,
    roughingMrrCm3PerMin: 5,
    finishingCm2PerMin: 9,
    cuttingSpeedMPerMin: 90,
    chipLoadMm: 0.04,
    notes: "Corrosion resistant, work-hardens — slower to cut than mild steel.",
    notesTh: "ทนการกัดกร่อน แข็งตัวเมื่อตัด กัดช้ากว่าเหล็กทั่วไป",
  },
  ss316: {
    id: "ss316",
    name: "Stainless Steel 316",
    group: "stainless",
    density: 8.0,
    pricePerKg: 210,
    roughingMrrCm3PerMin: 4.5,
    finishingCm2PerMin: 8,
    cuttingSpeedMPerMin: 80,
    chipLoadMm: 0.04,
    notes: "Marine and medical grade stainless, better chloride resistance than 304.",
    notesTh: "สแตนเลสเกรดงานทะเลและการแพทย์ ทนคลอไรด์ดีกว่า 304",
  },
  s45c: {
    id: "s45c",
    name: "Carbon Steel S45C (1045)",
    group: "steel",
    density: 7.85,
    pricePerKg: 55,
    roughingMrrCm3PerMin: 9,
    finishingCm2PerMin: 12,
    cuttingSpeedMPerMin: 150,
    chipLoadMm: 0.05,
    notes: "Cheap, strong, heat-treatable; needs a coating against rust.",
    notesTh: "ราคาถูก แข็งแรง ชุบแข็งได้ ต้องเคลือบผิวกันสนิม",
  },
  brass: {
    id: "brass",
    name: "Brass C3604",
    group: "copper",
    density: 8.5,
    pricePerKg: 330,
    roughingMrrCm3PerMin: 22,
    finishingCm2PerMin: 25,
    cuttingSpeedMPerMin: 250,
    chipLoadMm: 0.06,
    notes: "Free-machining, great for fittings, inserts and turned parts.",
    notesTh: "กลึง/กัดง่ายมาก เหมาะกับข้อต่อ อินเสิร์ท และงานกลึง",
  },
  ti6al4v: {
    id: "ti6al4v",
    name: "Titanium Ti-6Al-4V",
    group: "titanium",
    density: 4.43,
    pricePerKg: 1600,
    roughingMrrCm3PerMin: 2.5,
    finishingCm2PerMin: 5,
    cuttingSpeedMPerMin: 50,
    chipLoadMm: 0.04,
    notes: "Highest strength-to-weight, biocompatible; slow and expensive to machine.",
    notesTh: "อัตราความแข็งแรงต่อน้ำหนักสูงสุด เข้ากับร่างกายได้ กัดช้าและแพง",
  },
  pom: {
    id: "pom",
    name: "Acetal / POM (Delrin)",
    group: "plastic",
    density: 1.41,
    pricePerKg: 190,
    roughingMrrCm3PerMin: 40,
    finishingCm2PerMin: 35,
    cuttingSpeedMPerMin: 250,
    chipLoadMm: 0.1,
    notes: "Stiff, low friction, dimensionally stable — the best plastic to machine.",
    notesTh: "แข็ง แรงเสียดทานต่ำ ขนาดคงที่ เป็นพลาสติกที่กัดง่ายที่สุด",
  },
  pa6: {
    id: "pa6",
    name: "Nylon PA6 (cast)",
    group: "plastic",
    density: 1.15,
    pricePerKg: 170,
    roughingMrrCm3PerMin: 35,
    finishingCm2PerMin: 30,
    cuttingSpeedMPerMin: 200,
    chipLoadMm: 0.1,
    notes: "Tough and wear resistant; absorbs moisture, so hold looser tolerances.",
    notesTh: "เหนียว ทนสึก ดูดความชื้น จึงควรใช้พิกัดความเผื่อที่หลวมขึ้น",
  },
  peek: {
    id: "peek",
    name: "PEEK",
    group: "plastic",
    density: 1.3,
    pricePerKg: 4200,
    roughingMrrCm3PerMin: 25,
    finishingCm2PerMin: 25,
    cuttingSpeedMPerMin: 150,
    chipLoadMm: 0.08,
    notes: "High-temperature engineering plastic, chemical resistant, very costly stock.",
    notesTh: "พลาสติกวิศวกรรมทนความร้อนสูง ทนสารเคมี วัตถุดิบราคาสูงมาก",
  },
};

export const MATERIAL_LIST = Object.values(MATERIALS);
