"use client";

import { useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import ProductCard from "../../../components/ProductCard";
import { useCatalogProducts } from "../hooks/useCatalogProducts";

/** The first row holds every product of this category. */
const PROTEIN_CATEGORY_SLUG = "protein";

/**
 * The second row holds only these products, in this order; the rest are available in the catalog.
 * Matched by SKU (the first letter is Cyrillic), because slugs get changed in the admin panel.
 */
const AMINO_ACID_PRODUCT_SKUS = [
  "П0000001748", // Креатин моногидрат
  "П0000001769", // BCAA 2:1:1 Ананас
  "П0000001754", // L-Аргинин AAKG 2:1
  "П0000001765", // Бета-аланин
];

export default function Products() {
  const { products, isLoading, error, reload } = useCatalogProducts();

  // Category tabs are switched off while the home page shows two fixed rows (proteins, amino acids).
  // const [activeCategory, setActiveCategory] = useState("all");
  //
  // const tabs = useMemo(() => {
  //   const categories = new Map<string, CatalogProduct["category"]>();
  //   products.forEach((product) => categories.set(product.category.slug, product.category));
  //
  //   return [
  //     { id: "all", label: "Все", sortOrder: -1 },
  //     ...Array.from(categories.values())
  //       .sort((left, right) => left.sortOrder - right.sortOrder)
  //       .map((category) => ({ id: category.slug, label: category.title, sortOrder: category.sortOrder })),
  //   ];
  // }, [products]);
  //
  // const visibleProducts = useMemo(
  //   () => (activeCategory === "all" ? products : products.filter((product) => product.category.slug === activeCategory)),
  //   [activeCategory, products],
  // );

  // A row without products on sale is not rendered at all.
  const rows = useMemo(
    () =>
      [
        { id: "protein", label: "Протеины", products: products.filter((product) => product.category.slug === PROTEIN_CATEGORY_SLUG) },
        {
          id: "amino-acids",
          label: "Аминокислоты",
          products: AMINO_ACID_PRODUCT_SKUS.flatMap((sku) => products.filter((product) => product.sku === sku)),
        },
      ].filter((row) => row.products.length),
    [products],
  );

  return (
    <section id="catalog" className="page-gutter" aria-label="Каталог продуктов">
      {/* <div data-fade-up className="mb-[58px] flex flex-wrap gap-3.5 max-[600px]:mb-[30px] max-[600px]:flex-nowrap max-[600px]:overflow-x-auto max-[600px]:pb-1" role="tablist" aria-label="Категории товаров">
        {tabs.map((tab) => {
          const isActive = tab.id === activeCategory;
          return (
            <button
              key={tab.id}
              className={`shrink-0 cursor-pointer rounded-full border-0 px-5 py-[11px] text-base transition-colors ${isActive ? "bg-[#151a1c] text-white" : "bg-[#f8f8f8] text-[#151a1c]"}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(tab.id)}>
              {tab.label}
            </button>
          );
        })}
      </div> */}
      {isLoading ? (
        <div className="grid grid-cols-4 gap-9 max-[1439px]:grid-cols-3 max-[1099px]:grid-cols-2 max-[699px]:grid-cols-1" aria-label="Загрузка каталога">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-[480px] animate-pulse rounded-[22px] bg-[#fcfbf8]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[22px] bg-[#fcfbf8] px-6 py-10 text-center">
          <p className="text-[#5b6165]">Не удалось загрузить товары. Проверьте подключение и попробуйте ещё раз.</p>
          <button className="mt-5 cursor-pointer rounded-full bg-[#151a1c] px-5 py-3 text-white" type="button" onClick={reload}>
            Повторить
          </button>
        </div>
      ) : rows.length ? (
        <div className="flex flex-col gap-9 max-[1099px]:gap-[26px] max-[699px]:gap-5">
          {rows.map((row) => (
            <div key={row.id} role="group" aria-label={row.label}>
              <Swiper
                slidesPerView={1}
                spaceBetween={20}
                grabCursor
                watchOverflow
                breakpoints={{ 700: { slidesPerView: 2, spaceBetween: 26 }, 1100: { slidesPerView: 3, spaceBetween: 36 }, 1440: { slidesPerView: 4, spaceBetween: 36 } }}
                className="!overflow-hidden">
                {row.products.map((product, index) => (
                  <SwiperSlide key={product.id} className="h-auto">
                    <ProductCard product={product} animationDelay={index * 0.08} />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-[22px] bg-[#fcfbf8] px-6 py-10 text-center text-[#5b6165]">Товаров пока нет.</p>
      )}
    </section>
  );
}
