export const QR_TYPES = [
  "url",
  "text",
  "email",
  "phone",
  "sms",
  "wifi",
  "vcard",
  "whatsapp",
  "telegram",
  "location",
] as const;
export type QRType = (typeof QR_TYPES)[number];
export function makePayload(type: QRType, d: Record<string, string>) {
  switch (type) {
    case "url": {
      const u = new URL(d.url);
      if (!["http:", "https:"].includes(u.protocol))
        throw new Error("Only HTTP and HTTPS URLs are supported");
      return u.toString();
    }
    case "text":
      if (!d.text?.trim()) throw new Error("Enter some text");
      return d.text.trim();
    case "email":
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || ""))
        throw new Error("Enter a valid email");
      return `mailto:${d.email}${d.subject ? `?subject=${encodeURIComponent(d.subject)}` : ""}`;
    case "phone":
      if (!d.phone?.trim()) throw new Error("Enter a phone number");
      return `tel:${d.phone.trim()}`;
    case "sms":
      if (!d.phone?.trim()) throw new Error("Enter a phone number");
      return `SMSTO:${d.phone}:${d.message || ""}`;
    case "wifi":
      if (!d.ssid?.trim()) throw new Error("Enter a Wi-Fi network name");
      return `WIFI:T:${d.encryption || "WPA"};S:${d.ssid};P:${d.password || ""};H:${d.hidden === "true" ? "true" : "false"};;`;
    case "vcard":
      if (!d.name?.trim()) throw new Error("Enter a contact name");
      return `BEGIN:VCARD\nVERSION:3.0\nFN:${d.name}\nTEL:${d.phone || ""}\nEMAIL:${d.email || ""}\nORG:${d.organization || ""}\nEND:VCARD`;
    case "whatsapp": {
      const p = (d.phone || "").replace(/\D/g, "");
      if (!p) throw new Error("Enter WhatsApp number with country code");
      return `https://wa.me/${p}${d.message ? `?text=${encodeURIComponent(d.message)}` : ""}`;
    }
    case "telegram": {
      const u = (d.username || "").trim();
      if (!u) throw new Error("Enter a Telegram username or phone number");
      if (/^[+]?[\d\s-]{7,}$/.test(u))
        return `https://t.me/${u.replace(/[^\d+]/g, "")}`;
      const name = u.replace(/^@/, "");
      if (!/^[a-zA-Z0-9_]{4,}$/.test(name))
        throw new Error("Enter a valid Telegram username");
      return `https://t.me/${name}`;
    }
    case "location":
      if (!d.latitude || !d.longitude)
        throw new Error("Enter latitude and longitude");
      return `https://www.google.com/maps?q=${encodeURIComponent(d.latitude + "," + d.longitude)}`;
  }
}
