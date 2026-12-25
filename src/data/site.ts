/**
 * Firm-level settings & SRS mock data in one place.
 */
export type ContactChannel = {
  id: "whatsapp" | "viber" | "wechat" | "kakao";
  label: string;
  value: string;
  href?: string;
  kind: "link" | "copy";
  hint: string;
};

export const site = {
  name: "Faiz Law",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@faizlaw.lk",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  coordinates: "6.9271° N · 79.8612° E",
  address: "Level 4, Hulftsdorp Chambers, Colombo 12, Sri Lanka",
  whatsappHref: "https://wa.me/94770000000",
  leadCounsel: {
    name: "M. Faiz, Attorney-at-Law",
    enrollmentYear: "2016",
    qualifications: "LL.B. (Hons), Attorney-at-Law of the Supreme Court of Sri Lanka, Notary Public",
    languages: "English · සිංහල · தமிழ்",
    baslId: "BASL-2016-4821",
  },
  channels: [
    {
      id: "whatsapp",
      label: "WhatsApp",
      value: "+94 77 000 0000",
      href: "https://wa.me/94770000000",
      kind: "link",
      hint: "Direct chat",
    },
    {
      id: "viber",
      label: "Viber",
      value: "+94 77 000 0000",
      href: "viber://chat?number=%2B94770000000",
      kind: "link",
      hint: "Voice & chat",
    },
    {
      id: "wechat",
      label: "WeChat (China)",
      value: "FaizLaw_Colombo",
      kind: "copy",
      hint: "WeChat ID",
    },
    {
      id: "kakao",
      label: "Kakao & LINE (KR, JP)",
      value: "@faizlaw_lk",
      kind: "copy",
      hint: "Messenger handle",
    },
  ] as ContactChannel[],
  bankFallback: {
    bankName: "Commercial Bank of Ceylon PLC (Colombo Fort)",
    accountName: "Faiz Law Chambers Client Account",
    lkrAccount: "1000-4829-1920",
    swiftCode: "CCEYLKLX",
    ibanOrRouting: "LK48CCEY000100048291920",
    feeUsd: "$65 USD",
    feeLkr: "LKR 19,500",
  },
  qrSha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
};

function resolveCalLink(): string | null {
  const link = process.env.NEXT_PUBLIC_CAL_LINK?.trim();
  if (link) return link.replace(/^\/+|\/+$/g, "");
  const url = process.env.NEXT_PUBLIC_CAL_URL?.trim();
  if (!url || url.includes("your-handle")) return null;
  try {
    return new URL(url).pathname.replace(/^\/+|\/+$/g, "") || null;
  } catch {
    return null;
  }
}

export const cal = {
  link: resolveCalLink(),
  origin: process.env.NEXT_PUBLIC_CAL_ORIGIN || "https://app.cal.com",
};
