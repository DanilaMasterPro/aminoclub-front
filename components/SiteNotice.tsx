"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/Button";
import type { SiteNoticeSettings } from "@/api/types";
import { setScrollLocked } from "@/utils/scrollLock";

/** Version of the notice the visitor has closed: kept in sessionStorage for "visit", in localStorage for "once". */
const NOTICE_SEEN_KEY = "aminoclub_site_notice_seen_v1";

/** Changes with the title or text, so an edited notice is shown again to those who closed the previous one. */
function noticeVersion({ title, text }: Pick<SiteNoticeSettings, "title" | "text">) {
  let hash = 0;
  for (const char of `${title}\n${text}`) hash = (hash * 31 + char.codePointAt(0)!) | 0;
  return String(hash);
}

const SHORT_WORD = /^[«(„"]?(?:[A-Za-zА-Яа-яЁё]{1,2}|\d{1,4})$/;

/**
 * Russian typesetting for admin-typed text: a one- or two-letter word (в, с, на, и…) or a number is not left hanging
 * at the end of a line, and a dash does not start one. Their spaces become non-breaking; line breaks are kept.
 */
function typograph(text: string) {
  return text
    .split("\n")
    .map((line) => {
      const words = line.trim().split(/ +/);
      return words.map((word, index) => (index === words.length - 1 ? word : `${word}${SHORT_WORD.test(word) || /^[—–]$/.test(words[index + 1]) ? "\u00a0" : " "}`)).join("");
    })
    .join("\n");
}

const seenStorage = (frequency: SiteNoticeSettings["frequency"]) => (frequency === "once" ? window.localStorage : window.sessionStorage);

/** The popup itself, also used for the preview in the admin. Esc, the cross, the button or a click on the backdrop closes it. */
export function SiteNoticeModal({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    setScrollLocked(true);
    dialogRef.current?.focus({ preventScroll: true });
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      setScrollLocked(false);
      window.removeEventListener("keydown", closeOnEscape);
      previousFocus?.focus();
    };
  }, [onClose]);

  const closeOnBackdrop = (event: React.MouseEvent) => { if (event.target === event.currentTarget) onClose(); };
  const heading = title.trim();
  // A blank line starts a new paragraph; a single line break stays a line break inside it.
  const paragraphs = text.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);

  return createPortal(
    <div data-lenis-prevent className="fixed inset-0 z-[1000] overflow-y-auto overscroll-contain bg-[#15191a]/60 backdrop-blur-sm">
      <div onClick={closeOnBackdrop} className="flex min-h-full items-center justify-center px-4 py-10 max-[600px]:px-3 max-[600px]:py-3">
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={heading ? "site-notice-title" : undefined}
          aria-label={heading ? undefined : "Информация"}
          className="relative w-full max-w-[600px] rounded-[28px] bg-[#f5f3ed] px-14 pt-16 pb-12 text-[#161a1b] outline-none max-[700px]:rounded-[20px] max-[700px]:px-5 max-[700px]:pt-14 max-[700px]:pb-8"
        >
          <button type="button" onClick={onClose} aria-label="Закрыть" className="absolute top-5 right-5 grid size-11 place-items-center rounded-full bg-white transition hover:bg-[#009d0a] hover:text-white max-[700px]:top-3 max-[700px]:right-3">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5"><path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" /></svg>
          </button>

          {heading && (
            <h2 id="site-notice-title" className="mb-6 font-[family-name:var(--font-helvetica-neue)] text-[36px] leading-[1.1] font-normal tracking-[-0.04em] text-balance break-words max-[700px]:mb-5 max-[700px]:text-[28px]">
              {typograph(heading)}
            </h2>
          )}
          {/* Spacing grows with the level: lines < paragraphs (12px) < heading to text (24px) < text to button (32px). */}
          <div className="space-y-3 text-[17px] leading-[1.5] text-pretty break-words whitespace-pre-line text-[#4f555b] max-[700px]:text-base">
            {paragraphs.map((paragraph, index) => <p key={index}>{typograph(paragraph)}</p>)}
          </div>
          <Button className="mt-8" label="Понятно" onClick={onClose} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Informational popup that admins switch on and word in admin → «Инфо-окно». It opens when the visitor enters the site
 * and stays closed after that: for the rest of the browser session, or for good, until its title or text is changed.
 */
export default function SiteNotice({ notice }: { notice: SiteNoticeSettings }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { frequency } = notice;
  const version = noticeVersion(notice);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      try {
        setIsOpen(seenStorage(frequency).getItem(NOTICE_SEEN_KEY) !== version);
      } catch {
        setIsOpen(true);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [frequency, version]);

  const close = useCallback(() => {
    try {
      seenStorage(frequency).setItem(NOTICE_SEEN_KEY, version);
    } catch {
      // Storage unavailable (private mode): the notice simply reappears on the next page load.
    }
    setIsOpen(false);
  }, [frequency, version]);

  if (!isOpen || !notice.text.trim() || pathname?.startsWith("/admin")) return null;

  return <SiteNoticeModal title={notice.title} text={notice.text} onClose={close} />;
}
