"use client";

import type { ReactNode } from "react";
import AdminPageHeader from "./components/AdminPageHeader";
import AdminSettingsNav from "./components/AdminSettingsNav";
import { useAdminDeliverySettings } from "./hooks/useAdminDeliverySettings";

type OptionCardProps = {
  title: string;
  description: string;
  isOn: boolean;
  /** Off when the server lacks the configuration, so the switch cannot turn the option on. */
  canToggle: boolean;
  isSaving: boolean;
  testId: string;
  onToggle: () => void;
  children: ReactNode;
};

function OptionCard({ title, description, isOn, canToggle, isSaving, testId, onToggle, children }: OptionCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${isOn ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>
            {isOn ? "Включён" : "Отключён"}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isOn}
            aria-label={title}
            data-testid={testId}
            disabled={isSaving || !canToggle}
            onClick={onToggle}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${isOn ? "bg-[#009d0a]" : "bg-slate-300"}`}
          >
            <span className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform ${isOn ? "translate-x-5" : ""}`} />
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}

export default function AdminDeliverySettingsScreen() {
  const delivery = useAdminDeliverySettings();
  const settings = delivery.settings;
  const point = settings?.selfPickup ?? null;
  const cdek = settings?.cdek ?? null;

  return (
    <section className="max-w-5xl">
      <AdminPageHeader eyebrow="Системные параметры" title="Доставка" />
      <AdminSettingsNav />

      {delivery.error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{delivery.error}</p>}
      {delivery.notice && <p role="status" className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{delivery.notice}</p>}
      {delivery.isLoading && <p className="mb-4 text-sm text-slate-500">Загружаем…</p>}

      {settings && (
        <div className="grid gap-5">
          <OptionCard
            title="Самовывоз"
            description="Покупатель бесплатно забирает заказ сам. Если отключить, при оформлении заказа останется только доставка. Заказы, которые уже оформлены с самовывозом, не меняются."
            isOn={Boolean(settings.selfPickupEnabled && point)}
            canToggle={Boolean(point)}
            isSaving={delivery.isSaving}
            testId="self-pickup-switch"
            onToggle={() => void delivery.setSelfPickupEnabled(!settings.selfPickupEnabled)}
          >
            {point ? (
              <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Адрес</dt>
                  <dd className="mt-1 font-medium">{point.address}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Режим работы</dt>
                  <dd className="mt-1 font-medium">{point.schedule || "—"}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-5 border-t border-slate-100 pt-5 text-sm text-slate-600">
                Адрес самовывоза на сервере не задан, поэтому покупателям он не предлагается. Чтобы включить, попросите разработчика указать адрес.
              </p>
            )}
          </OptionCard>

          <OptionCard
            title="СДЕК"
            description="Доставка в пункты выдачи и постаматы СДЕК с выбором на карте. Стоимость считается по тарифу СДЕК, заказ в СДЕК создаётся после оплаты. Уже оформленные заказы не меняются."
            isOn={Boolean(settings.cdekEnabled && cdek)}
            canToggle={Boolean(cdek)}
            isSaving={delivery.isSaving}
            testId="cdek-switch"
            onToggle={() => void delivery.setCdekEnabled(!settings.cdekEnabled)}
          >
            {cdek ? (
              <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Откуда уходят посылки</dt>
                  <dd className="mt-1 font-medium">
                    {cdek.mode === "office" ? `Сдаём в офис СДЕК ${cdek.shipmentPoint}` : `Курьер СДЕК забирает: ${cdek.fromAddress}`}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-5 border-t border-slate-100 pt-5 text-sm text-slate-600">
                Ключи СДЕК или пункт отправки на сервере не заданы, поэтому покупателям СДЕК не предлагается. Чтобы включить, попросите разработчика их указать.
              </p>
            )}
          </OptionCard>
        </div>
      )}
    </section>
  );
}
