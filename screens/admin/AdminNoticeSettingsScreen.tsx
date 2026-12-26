"use client";

import { FormEvent, useCallback, useState } from "react";
import { defaultSiteSettings } from "@/api/site-settings";
import type { SiteNoticeSettings } from "@/api/types";
import { SiteNoticeModal } from "@/components/SiteNotice";
import AdminPageHeader from "./components/AdminPageHeader";
import AdminSettingsNav from "./components/AdminSettingsNav";
import { useAdminSettingSection } from "./hooks/useAdminSettings";

const inputClassName = "mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#009d0a]";

const TITLE_MAX_LENGTH = 120;
const TEXT_MAX_LENGTH = 3000;

const frequencies: Array<{ value: SiteNoticeSettings["frequency"]; label: string }> = [
  { value: "visit", label: "При каждом заходе на сайт" },
  { value: "once", label: "Один раз, пока не изменится текст" },
];

export default function AdminNoticeSettingsScreen() {
  const settings = useAdminSettingSection("notice", defaultSiteSettings.notice);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const closePreview = useCallback(() => setIsPreviewOpen(false), []);
  const { enabled, title, text, frequency } = settings.value;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void settings.save();
  };

  return (
    <section className="max-w-5xl">
      <AdminPageHeader eyebrow="Объявление для посетителей" title="Информационное окно" />
      <AdminSettingsNav />
      <form onSubmit={submit} className="grid gap-5 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <label className="flex w-fit cursor-pointer items-center gap-3 text-sm font-medium">
            <input type="checkbox" checked={enabled} onChange={(event) => settings.setValue((current) => ({ ...current, enabled: event.target.checked }))} className="size-4 accent-[#009d0a]" />
            Показывать окно на сайте
          </label>
          <p className="mt-2 text-sm text-slate-500">
            {enabled
              ? "После сохранения окно увидит каждый посетитель, когда откроет сайт. В админке оно не показывается."
              : "Окно выключено: посетители его не видят, текст ниже сохранится как черновик."}
          </p>
        </div>
        <label className="text-sm font-medium">
          Заголовок <span className="font-normal text-slate-500">(необязательно)</span>
          <input value={title} maxLength={TITLE_MAX_LENGTH} onChange={(event) => settings.setValue((current) => ({ ...current, title: event.target.value }))} placeholder="Например: График работы в праздники" className={inputClassName} />
        </label>
        <label className="text-sm font-medium">
          Текст
          <textarea rows={8} required={enabled} maxLength={TEXT_MAX_LENGTH} value={text} onChange={(event) => settings.setValue((current) => ({ ...current, text: event.target.value }))} className={inputClassName} />
          <span className="mt-1 block text-xs font-normal text-slate-500">Обычный текст. Пустая строка начинает новый абзац, перенос строки сохраняется. {text.length} / {TEXT_MAX_LENGTH}</span>
        </label>
        <label className="text-sm font-medium sm:max-w-md">
          Как часто показывать
          <select value={frequency} onChange={(event) => settings.setValue((current) => ({ ...current, frequency: event.target.value as SiteNoticeSettings["frequency"] }))} className={inputClassName}>
            {frequencies.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <span className="mt-1 block text-xs font-normal text-slate-500">
            {frequency === "visit"
              ? "Посетитель закрыл окно — до конца визита оно не появится, при следующем заходе покажется снова."
              : "Посетитель закрыл окно — больше оно не появится. Измените заголовок или текст, и окно покажется всем заново."}
          </span>
        </label>

        {settings.message && <p className="text-sm text-slate-600" aria-live="polite">{settings.message}</p>}
        <div className="flex flex-wrap gap-3">
          <button disabled={settings.isSaving || settings.isLoading} className="rounded-lg bg-[#009d0a] px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-50">
            {settings.isSaving ? "Сохраняем…" : "Сохранить"}
          </button>
          <button type="button" disabled={!text.trim()} onClick={() => setIsPreviewOpen(true)} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium hover:border-[#009d0a] disabled:opacity-50">
            Предпросмотр
          </button>
        </div>
      </form>
      {isPreviewOpen && <SiteNoticeModal title={title} text={text} onClose={closePreview} />}
    </section>
  );
}
