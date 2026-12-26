import { cache } from "react";
import { serverApiUrl } from "./server-api-url";
import type { CmsPage, SiteSettings } from "./types";

export const defaultSiteSettings: SiteSettings = {
  general: {
    phone: "8 (812) 325-03-29",
    secondPhone: "+7 (921) 348-63-71",
    email: "info@aminoclub.spb.ru",
    logoUrl: "/icons/logo.svg",
    socialLinks: [
      { id: "vk", label: "ВКонтакте", url: "#", iconUrl: "/icons/footer/vk.svg" },
      { id: "telegram", label: "Telegram", url: "#", iconUrl: "/icons/footer/telegram.svg" },
      { id: "instagram", label: "Instagram", url: "#", iconUrl: "/icons/footer/instagram.svg" },
    ],
  },
  seo: {
    title: "AMINOCLUB — спортивное питание",
    description: "Спортивное питание для ежедневного режима.",
    keywords: ["AMINOCLUB", "спортивное питание"],
    imageUrl: "/images/hero-v4.png",
    pages: {
      catalog: { title: "Каталог спортивного питания — AMINOCLUB", description: "Протеин, BCAA, креатин, L-карнитин, глютамин и аргинин AMINOCLUB. Доставка по России через Яндекс Доставку.", keywords: ["каталог спортивного питания", "протеин", "BCAA", "креатин", "AMINOCLUB"] },
      contacts: { title: "Контакты — AMINOCLUB", description: "Связаться с AMINOCLUB: телефон, электронная почта и форма обратной связи.", keywords: ["контакты", "AMINOCLUB"] },
      news: { title: "Блог — AMINOCLUB", description: "Статьи AMINOCLUB о спортивном питании, тренировках и восстановлении.", keywords: ["блог", "спортивное питание", "AMINOCLUB"] },
      affiliate: { title: "Партнёрская программа — AMINOCLUB", description: "Партнёрская программа AMINOCLUB для тренеров и спортивных экспертов.", keywords: ["партнёрская программа", "тренерам", "AMINOCLUB"] },
    },
  },
  menus: {
    header: [
      { id: "catalog", label: "Каталог", href: "/#catalog" },
      { id: "affiliate", label: "Партнёрская программа", href: "/affiliate" },
    ],
    footer: [
      { id: "creatine", label: "Креатин", href: "/#catalog", group: "Каталог" },
      { id: "bcaa", label: "BCAA", href: "/#catalog", group: "Каталог" },
      { id: "l-carnitine", label: "L-карнитин", href: "/#catalog", group: "Каталог" },
      { id: "beta-alanine", label: "Бета-аланин", href: "/#catalog", group: "Каталог" },
      { id: "delivery", label: "Доставка и оплата", href: "/delivery", group: "Покупателям" },
      { id: "contacts", label: "Контакты", href: "/contacts", group: "Покупателям" },
      { id: "privacy", label: "Политика", href: "/privacy", group: "Документы" },
      { id: "offer", label: "Оферта", href: "/offer", group: "Документы" },
      { id: "consent", label: "Согласие на обработку данных", href: "/consent", group: "Документы" },
      { id: "terms", label: "Пользовательское соглашение", href: "/terms", group: "Документы" },
      { id: "requisites", label: "Реквизиты", href: "/requisites", group: "Документы" },
      { id: "partner-program", label: "Партнёрская программа", href: "/affiliate", group: "Документы" },
    ],
  },
  notice: { enabled: false, title: "", text: "", frequency: "visit" },
};

const apiUrl = serverApiUrl;

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!apiUrl) return defaultSiteSettings;

  try {
    const response = await fetch(`${apiUrl}/settings`, { cache: "no-store" });
    if (!response.ok) return defaultSiteSettings;
    return await response.json() as SiteSettings;
  } catch {
    return defaultSiteSettings;
  }
});

export const getCmsPage = cache(async (slug: string): Promise<CmsPage | null> => {
  if (!apiUrl) return null;

  try {
    const response = await fetch(`${apiUrl}/pages/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (!response.ok) return null;
    return await response.json() as CmsPage;
  } catch {
    return null;
  }
});
