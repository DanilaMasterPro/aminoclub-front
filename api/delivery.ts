import api from "./client";
import type { DeliveryLocation, DeliveryPayload, DeliveryProvider, DeliveryQuote, PickupPoint, SelfPickupPoint } from "./types";

/** Cities of the carrier: `geoId` is a Yandex geo_id or a CDEK city code. */
export async function findLocations(query: string, provider: DeliveryProvider, signal?: AbortSignal) {
  const { data } = await api.get<DeliveryLocation[]>("/delivery/locations", { params: { query, provider }, signal });
  return data;
}

export async function findPickupPoints(geoId: number, search: string, provider: DeliveryProvider, signal?: AbortSignal) {
  const { data } = await api.get<{ total: number; items: PickupPoint[] }>("/delivery/pickup-points", {
    params: { geoId, search: search || undefined, provider },
    signal,
  });
  return data;
}

/** All matching points with coordinates, for the map (the list endpoint returns only the first 50). */
export async function findMapPickupPoints(geoId: number, search: string, provider: DeliveryProvider, signal?: AbortSignal) {
  const { data } = await api.get<{ items: PickupPoint[] }>("/delivery/pickup-points/map", {
    params: { geoId, search: search || undefined, provider },
    signal,
  });
  return data.items;
}

/** Carriers offered besides Yandex Delivery. */
export async function getCarriers(signal?: AbortSignal) {
  const { data } = await api.get<{ cdek: boolean }>("/delivery/carriers", { signal });
  return data;
}

export async function getSelfPickupPoint(signal?: AbortSignal): Promise<SelfPickupPoint | null> {
  const { data } = await api.get<{ available: boolean; address?: string; schedule?: string }>("/delivery/self-pickup", { signal });
  return data.available && data.address ? { address: data.address, schedule: data.schedule ?? "" } : null;
}

export async function quoteDelivery(
  items: Array<{ productId: string; quantity: number }>,
  delivery: DeliveryPayload,
  signal?: AbortSignal,
) {
  const { data } = await api.post<DeliveryQuote>("/delivery/quote", { items, delivery }, { signal });
  return data;
}
