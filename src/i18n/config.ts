export const locales = ["en", "si", "ta"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeLabels: Record<Locale, { short: string; name: string }> = {
  en: { short: "EN", name: "English" },
  si: { short: "සිං", name: "සිංහල" },
  ta: { short: "தமி", name: "தமிழ்" },
};

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);
