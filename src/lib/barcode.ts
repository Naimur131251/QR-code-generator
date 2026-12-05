export const BARCODE_FORMATS = [
  {
    value: "CODE128",
    label: "CODE128 — সব কাজে (সাধারণ)",
    placeholder: "যেকোনো লেখা / নম্বর",
    hint: "অক্ষর, সংখ্যা, চিহ্ন — সব চলবে। দোকান/ইনভেন্টরির জন্য সেরা ডিফল্ট।",
  },
  {
    value: "EAN13",
    label: "EAN-13 — প্রোডাক্ট (খুচরা)",
    placeholder: "978020137962 (12 বা 13 ডিজিট)",
    hint: "12 ডিজিট দিলে শেষ check digit নিজে যোগ হবে। শুধু সংখ্যা।",
  },
  {
    value: "EAN8",
    label: "EAN-8 — ছোট প্রোডাক্ট",
    placeholder: "1234567 (7 বা 8 ডিজিট)",
    hint: "7 ডিজিট দিলে check digit নিজে যোগ হবে। শুধু সংখ্যা।",
  },
  {
    value: "UPC",
    label: "UPC — আমেরিকা/কানাডা প্রোডাক্ট",
    placeholder: "12345678901 (11 বা 12 ডিজিট)",
    hint: "11 ডিজিট দিলে check digit নিজে যোগ হবে। শুধু সংখ্যা।",
  },
  {
    value: "CODE39",
    label: "CODE39 — গুদাম / লজিস্টিকস",
    placeholder: "CODE-123",
    hint: "বড় হাতের অক্ষর, সংখ্যা আর - . $ / + % চিহ্ন চলবে।",
  },
  {
    value: "ITF14",
    label: "ITF-14 — কার্টন / শিপিং",
    placeholder: "12345678901231 (14 ডিজিট)",
    hint: "ঠিক 14 ডিজিট লাগবে।",
  },
  {
    value: "MSI",
    label: "MSI — লাইব্রেরি / ইনভেন্টরি",
    placeholder: "123456",
    hint: "শুধু সংখ্যা।",
  },
  {
    value: "pharmacode",
    label: "Pharmacode — ওষুধ শিল্প",
    placeholder: "1234",
    hint: "3 থেকে 131070-এর মধ্যে যেকোনো সংখ্যা।",
  },
] as const;

export type BarcodeFormat = (typeof BARCODE_FORMATS)[number]["value"];

export function barcodeFormatInfo(format: string) {
  return BARCODE_FORMATS.find((f) => f.value === format) ?? BARCODE_FORMATS[0];
}

function eanChecksumOk(digits: string, weights: number[]) {
  const sum = digits
    .slice(0, -1)
    .split("")
    .reduce((acc, d, i) => acc + Number(d) * weights[i % weights.length], 0);
  const check = (10 - (sum % 10)) % 10;
  return check === Number(digits[digits.length - 1]);
}

/** ভ্যালু ঠিক থাকলে null, সমস্যা থাকলে Bangla error message ফেরত দেয়। */
export function validateBarcode(format: string, raw: string): string | null {
  const v = (raw || "").trim();
  if (!v) return "আগে বারকোডের কনটেন্ট লেখো";
  switch (format) {
    case "CODE128":
      return v.length > 80 ? "CODE128-এ সর্বোচ্চ 80 অক্ষর রাখো" : null;
    case "CODE39":
      return /^[0-9A-Z\-. $/+%]+$/.test(v.toUpperCase())
        ? null
        : "CODE39-তে শুধু বড় হাতের অক্ষর, সংখ্যা আর - . $ / + % চলবে";
    case "EAN13": {
      if (!/^\d{12,13}$/.test(v))
        return "EAN-13-তে 12 বা 13 ডিজিট সংখ্যা লাগবে";
      if (v.length === 13 && !eanChecksumOk(v, [1, 3]))
        return "শেষ ডিজিটটা (check digit) মিলছে না — 12 ডিজিট দাও, আমি নিজে যোগ করে দেব";
      return null;
    }
    case "EAN8": {
      if (!/^\d{7,8}$/.test(v)) return "EAN-8-তে 7 বা 8 ডিজিট সংখ্যা লাগবে";
      if (v.length === 8 && !eanChecksumOk(v, [3, 1]))
        return "শেষ ডিজিটটা (check digit) মিলছে না — 7 ডিজিট দাও, আমি নিজে যোগ করে দেব";
      return null;
    }
    case "UPC": {
      if (!/^\d{11,12}$/.test(v)) return "UPC-তে 11 বা 12 ডিজিট সংখ্যা লাগবে";
      if (v.length === 12 && !eanChecksumOk(v, [3, 1]))
        return "শেষ ডিজিটটা (check digit) মিলছে না — 11 ডিজিট দাও, আমি নিজে যোগ করে দেব";
      return null;
    }
    case "ITF14":
      return /^\d{14}$/.test(v) ? null : "ITF-14-তে ঠিক 14 ডিজিট সংখ্যা লাগবে";
    case "MSI":
      return /^\d+$/.test(v) ? null : "MSI-তে শুধু সংখ্যা চলবে";
    case "pharmacode": {
      const n = Number(v);
      return /^\d+$/.test(v) && n >= 3 && n <= 131070
        ? null
        : "Pharmacode-এ 3 থেকে 131070-এর মধ্যে সংখ্যা লাগবে";
    }
    default:
      return null;
  }
}
