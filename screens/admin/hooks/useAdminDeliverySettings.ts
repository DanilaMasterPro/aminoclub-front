"use client";

import api from "@/api/client";
import type { SelfPickupPoint } from "@/api/types";
import axios from "axios";
import { useEffect, useState } from "react";
import type { CdekIntake } from "../order-labels";

export type DeliverySettings = {
  selfPickupEnabled: boolean;
  /** Address and hours from the server config; null while the address is not set there. */
  selfPickup: SelfPickupPoint | null;
  cdekEnabled: boolean;
  /** Where CDEK parcels leave from; null while the CDEK keys or the sender are not set on the server. */
  cdek: {
    mode: "office" | "door";
    shipmentPoint: string | null;
    fromAddress: string | null;
    /** When the site calls the CDEK courier; null while it does not (the shop calls him itself). ISO weekdays: 1 is Monday. */
    intake: { timeFrom: string; timeTo: string; cutoff: string; weekdays: number[] } | null;
    /** The latest courier pickups, newest first, with the number of parcels on each. */
    intakes: Array<CdekIntake & { statusText: string | null; parcels: number }>;
  } | null;
};

type SettingChange = Partial<Pick<DeliverySettings, "selfPickupEnabled" | "cdekEnabled">>;

function getErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) return fallback;
  const message = error.response?.data?.message;
  return Array.isArray(message) ? message.join(". ") : message ?? fallback;
}

function noticeFor(change: SettingChange, data: DeliverySettings) {
  if (change.cdekEnabled !== undefined) {
    return data.cdekEnabled ? "СДЕК включён: покупатели видят его при оформлении заказа." : "СДЕК отключён: при оформлении заказа его больше нет.";
  }
  return data.selfPickupEnabled ? "Самовывоз включён: покупатели снова видят его при оформлении заказа." : "Самовывоз отключён: при оформлении заказа остаётся только доставка.";
}

/** «Настройки → Доставка»: each switch is saved as soon as it is flipped. */
export function useAdminDeliverySettings() {
  const [settings, setSettings] = useState<DeliverySettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api.get<DeliverySettings>("/admin/delivery/settings", { signal: controller.signal })
      .then(({ data }) => setSettings(data))
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(loadError, "Не удалось загрузить настройки доставки"));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, []);

  const update = async (change: SettingChange) => {
    setIsSaving(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.patch<DeliverySettings>("/admin/delivery/settings", change);
      setSettings(data);
      setNotice(noticeFor(change, data));
    } catch (saveError: unknown) {
      setError(getErrorMessage(saveError, "Не удалось сохранить настройку"));
    } finally {
      setIsSaving(false);
    }
  };

  return {
    settings,
    isLoading,
    isSaving,
    error,
    notice,
    setSelfPickupEnabled: (selfPickupEnabled: boolean) => update({ selfPickupEnabled }),
    setCdekEnabled: (cdekEnabled: boolean) => update({ cdekEnabled }),
  };
}
