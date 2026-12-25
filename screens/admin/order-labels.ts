export const orderStatusLabels: Record<string, string> = {
  NEW: "Новый",
  AWAITING_PAYMENT: "Ожидает оплаты",
  PAID: "Оплачен",
  PROCESSING: "В обработке",
  PACKING: "Собирается",
  SHIPPED: "Передан в доставку",
  COMPLETED: "Завершён",
  CANCELLED: "Отменён",
};

export const paymentStatusLabels: Record<string, string> = {
  PENDING: "Ожидает оплаты",
  WAITING_FOR_CAPTURE: "Ожидает подтверждения",
  SUCCEEDED: "Оплачен",
  CANCELED: "Отменён",
};

export const shipmentProviderLabels: Record<string, string> = {
  YANDEX_DELIVERY: "Яндекс Доставка",
  CDEK: "СДЕК",
  SELF_PICKUP: "Самовывоз",
};

export const shipmentStatusLabels: Record<string, string> = {
  PENDING: "Заявка не создана",
  CREATED: "Заявка создана",
  IN_TRANSIT: "В пути",
  READY_FOR_PICKUP: "Ждёт в пункте выдачи",
  DELIVERED: "Доставлен",
  CANCELLED: "Отменён",
  RETURNED: "Возврат",
  FAILED: "Ошибка",
};

/** A CDEK courier pickup: one a day collects every CDEK parcel waiting at the shop. */
export interface CdekIntake {
  /** YYYY-MM-DD and HH:MM in the shop's time zone. */
  date: string;
  timeFrom: string;
  timeTo: string;
  status: string;
  /** Number of the request in the CDEK personal account, once CDEK has accepted it. */
  number: string | null;
  lastError: string | null;
}

export const cdekIntakeStatusLabels: Record<string, string> = {
  PENDING: "Курьер ещё не вызван",
  REQUESTED: "Заявка отправлена в СДЕК",
  CONFIRMED: "Курьер вызван",
  FAILED: "Курьер не вызван",
};

/** «28.12.2026, 14:00–17:00». */
export function formatCdekIntakeTime(intake: Pick<CdekIntake, "date" | "timeFrom" | "timeTo">) {
  return `${intake.date.split("-").reverse().join(".")}, ${intake.timeFrom}–${intake.timeTo}`;
}

export const receiptStatusLabels: Record<string, string> = {
  PENDING: "Ожидает отправки",
  SENT: "Отправлен в кассу",
  DONE: "Пробит",
  FAILED: "Ошибка",
  SKIPPED: "Не отправлялся",
};
