"use client";

import api from "@/api/client";
import type { SelfPickupPoint } from "@/api/types";
import axios from "axios";
import { useEffect, useState } from "react";

type DeliverySettings = {
  selfPickupEnabled: boolean;
  /** Address and hours from the server config; null while the address is not set there. */
  selfPickup: SelfPickupPoint | null;
};

function getErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) return fallback;
  const message = error.response?.data?.message;
  return Array.isArray(message) ? message.join(". ") : message ?? fallback;
}

/** «Настройки → Доставка»: the self-pickup switch is saved as soon as it is flipped. */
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

  const setSelfPickupEnabled = async (selfPickupEnabled: boolean) => {
    setIsSaving(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.patch<DeliverySettings>("/admin/delivery/settings", { selfPickupEnabled });
      setSettings(data);
      setNotice(data.selfPickupEnabled ? "Самовывоз включён: покупатели снова видят его при оформлении заказа." : "Самовывоз отключён: при оформлении заказа остаётся только доставка.");
    } catch (saveError: unknown) {
      setError(getErrorMessage(saveError, "Не удалось сохранить настройку"));
    } finally {
      setIsSaving(false);
    }
  };

  return { settings, isLoading, isSaving, error, notice, setSelfPickupEnabled };
}
