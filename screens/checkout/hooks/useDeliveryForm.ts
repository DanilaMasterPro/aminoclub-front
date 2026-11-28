"use client";

import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { findLocations, findMapPickupPoints, findPickupPoints, getCarriers, getSelfPickupPoint, quoteDelivery } from "@/api/delivery";
import type {
  DeliveryAddress,
  DeliveryLocation,
  DeliveryMethod,
  DeliveryPayload,
  DeliveryProvider,
  DeliveryQuote,
  PickupPoint,
  SelfPickupPoint,
} from "@/api/types";

type CheckoutLine = { productId: string; quantity: number };
type Keyed<T> = { key: string; value: T };
/** The top-level choice at checkout: a carrier, or collecting the order at the shop. */
export type DeliveryCarrier = DeliveryProvider | "SELF_PICKUP";
type CityState = { query: string; location: DeliveryLocation | null };

const emptyCity: CityState = { query: "", location: null };

function errorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) return fallback;
  const message = error.response?.data?.message;
  return (Array.isArray(message) ? message[0] : message) ?? fallback;
}

/** «Россия, Московская область, Химки» → «Химки»: prefills the CDEK city search from the Yandex one. */
function cityName(address: string) {
  return address.split(",").map((part) => part.trim()).filter(Boolean).at(-1) ?? "";
}

export function useDeliveryForm(lines: CheckoutLine[]) {
  const [carrierChoice, setCarrierChoice] = useState<DeliveryCarrier>("YANDEX_DELIVERY");
  const [cdekAvailable, setCdekAvailable] = useState(false);
  // Each carrier has its own city directory (Yandex geo_id vs CDEK city code), so each keeps its own city.
  const [cities, setCities] = useState<Record<DeliveryProvider, CityState>>({ YANDEX_DELIVERY: emptyCity, CDEK: emptyCity });
  const [suggestions, setSuggestions] = useState<Keyed<DeliveryLocation[]>>({ key: "", value: [] });
  const [shippingMethod, setShippingMethod] = useState<Exclude<DeliveryMethod, "SELF_PICKUP">>("PICKUP_POINT");
  const [selfPickupPoint, setSelfPickupPoint] = useState<SelfPickupPoint | null>(null);
  const [pointSearch, setPointSearch] = useState("");
  const [points, setPoints] = useState<Keyed<{ total: number; items: PickupPoint[] }>>({ key: "", value: { total: 0, items: [] } });
  const [mapPoints, setMapPoints] = useState<Keyed<PickupPoint[]>>({ key: "", value: [] });
  const [pickupPoint, setPickupPoint] = useState<PickupPoint | null>(null);
  const [address, setAddressValue] = useState<DeliveryAddress>({ street: "", house: "" });
  const [quoteState, setQuoteState] = useState<Keyed<{ quote: DeliveryQuote | null; error: string }>>({ key: "", value: { quote: null, error: "" } });

  // An option the server does not offer falls back to Yandex Delivery; the choice is kept in case it appears later.
  const carrier: DeliveryCarrier =
    (carrierChoice === "SELF_PICKUP" && !selfPickupPoint) || (carrierChoice === "CDEK" && !cdekAvailable) ? "YANDEX_DELIVERY" : carrierChoice;
  const provider: DeliveryProvider | null = carrier === "SELF_PICKUP" ? null : carrier;
  // CDEK delivers only to pickup points; for Yandex the last chosen method is kept when switching carriers.
  const method: DeliveryMethod = carrier === "SELF_PICKUP" ? "SELF_PICKUP" : carrier === "CDEK" ? "PICKUP_POINT" : shippingMethod;
  const { query: cityQuery, location } = provider ? cities[provider] : emptyCity;

  const cityKey = provider && !location && cityQuery.trim().length >= 3 ? `${provider}|${cityQuery.trim()}` : "";
  const pointsKey = provider && location && method === "PICKUP_POINT" ? `${provider}|${location.geoId}|${pointSearch.trim()}` : "";

  const payload = useMemo<DeliveryPayload | null>(() => {
    if (method === "SELF_PICKUP") return { method };
    if (!location || !provider) return null;
    const base = { provider, city: location.address, ...(location.geoId ? { geoId: location.geoId } : {}) };
    if (method === "PICKUP_POINT") return pickupPoint ? { ...base, method, pickupPointId: pickupPoint.id } : null;
    if (address.street.trim().length < 2 || !address.house.trim()) return null;
    const trimmed = Object.fromEntries(Object.entries(address).map(([key, value]) => [key, value?.trim() || undefined]));
    return { ...base, method, address: trimmed as unknown as DeliveryAddress };
  }, [address, location, method, pickupPoint, provider]);

  const quoteKey = payload && lines.length ? JSON.stringify([payload, lines]) : "";

  useEffect(() => {
    const controller = new AbortController();
    // Without an answer the options simply stay hidden.
    getSelfPickupPoint(controller.signal).then(setSelfPickupPoint).catch(() => undefined);
    getCarriers(controller.signal).then((carriers) => setCdekAvailable(carriers.cdek)).catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!cityKey || !provider) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      findLocations(cityQuery.trim(), provider, controller.signal)
        .then((value) => setSuggestions({ key: cityKey, value }))
        .catch(() => { if (!controller.signal.aborted) setSuggestions({ key: cityKey, value: [] }); });
    }, 300);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [cityKey, cityQuery, provider]);

  useEffect(() => {
    if (!pointsKey || !location || !provider) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      findPickupPoints(location.geoId, pointSearch.trim(), provider, controller.signal)
        .then((value) => setPoints({ key: pointsKey, value }))
        .catch(() => { if (!controller.signal.aborted) setPoints({ key: pointsKey, value: { total: 0, items: [] } }); });
    }, 300);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [location, pointSearch, pointsKey, provider]);

  // The map gets every matching point of the city with coordinates (same search as the list).
  useEffect(() => {
    if (!pointsKey || !location || !provider) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      findMapPickupPoints(location.geoId, pointSearch.trim(), provider, controller.signal)
        .then((value) => setMapPoints({ key: pointsKey, value }))
        .catch(() => { if (!controller.signal.aborted) setMapPoints({ key: pointsKey, value: [] }); });
    }, 300);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [location, pointSearch, pointsKey, provider]);

  useEffect(() => {
    if (!quoteKey || !payload) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      quoteDelivery(lines, payload, controller.signal)
        .then((quote) => setQuoteState({ key: quoteKey, value: { quote, error: "" } }))
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setQuoteState({ key: quoteKey, value: { quote: null, error: errorMessage(error, "Не удалось рассчитать доставку") } });
        });
    }, 500);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [lines, payload, quoteKey]);

  const setCity = (value: CityState) => {
    if (!provider) return;
    setCities((current) => ({ ...current, [provider]: value }));
    setPickupPoint(null);
  };

  const setCityQuery = (value: string) => setCity({ query: value, location: null });

  const selectLocation = (value: DeliveryLocation) => {
    setCity({ query: value.address, location: value });
    setPointSearch("");
  };

  const setCarrier = (value: DeliveryCarrier) => {
    if (value === carrier) return;
    setCarrierChoice(value);
    // A point belongs to one carrier's network.
    setPickupPoint(null);
    setPointSearch("");
    const yandexCity = cities.YANDEX_DELIVERY.location;
    if (value === "CDEK" && !cities.CDEK.query && yandexCity) {
      setCities((current) => ({ ...current, CDEK: { query: cityName(yandexCity.address), location: null } }));
    }
  };

  /** Pickup point or courier, within Yandex Delivery. */
  const setMethod = (value: Exclude<DeliveryMethod, "SELF_PICKUP">) => setShippingMethod(value);
  const setAddress = (field: keyof DeliveryAddress, value: string) => setAddressValue((current) => ({ ...current, [field]: value }));

  const currentQuote = quoteState.key === quoteKey ? quoteState.value : null;
  const carriers: DeliveryCarrier[] = [
    "YANDEX_DELIVERY",
    ...(cdekAvailable ? (["CDEK"] as const) : []),
    ...(selfPickupPoint ? (["SELF_PICKUP"] as const) : []),
  ];

  return {
    carrier,
    carriers,
    cityQuery,
    location,
    suggestions: cityKey && suggestions.key === cityKey ? suggestions.value : [],
    isSearchingCity: Boolean(cityKey) && suggestions.key !== cityKey,
    method,
    selfPickupPoint,
    pointSearch,
    points: points.key === pointsKey ? points.value : { total: 0, items: [] },
    isLoadingPoints: Boolean(pointsKey) && points.key !== pointsKey,
    mapPoints: mapPoints.key === pointsKey ? mapPoints.value : [],
    pickupPoint,
    address,
    payload,
    quote: currentQuote?.quote ?? null,
    quoteError: currentQuote?.error ?? "",
    isQuoting: Boolean(quoteKey) && !currentQuote,
    setCarrier,
    setCityQuery,
    selectLocation,
    setMethod,
    setPointSearch,
    setPickupPoint,
    setAddress,
  };
}

export type DeliveryFormState = ReturnType<typeof useDeliveryForm>;
