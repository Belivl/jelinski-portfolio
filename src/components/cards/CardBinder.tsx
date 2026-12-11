import { useEffect, useRef, useState, useCallback } from "react";
import { createPortal, flushSync } from "react-dom";
import { useQueries } from "convex/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { sampleCards, type CollectionCard } from "../../../convex/cardModel";
import { useLanguage } from "@/lib/LanguageContext";
import { cn } from "@/lib/utils";
import { lockScroll } from "@/lib/scrollLock";
import { getPageNumbers } from "@/lib/pagination";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { CoverKeyTabs } from "@/components/gallery/CoverKeyTabs";
import { HoloCard } from "./HoloCard";
import { Pocket3DModalCard } from "./Pocket3DModalCard";
import {
  loadPocketCatalog,
  resolvePocket3DForCard,
  type PocketCatalogData,
} from "./pocketCatalog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SectionTitle } from "@/components/sections/about/SectionTitle";

/** Accents borrowed from the binders themselves: brass for the physical one, the Pocket rings' sky blue. */
const PHYSICAL_ACCENT = "#cdb58a";
const POCKET_ACCENT = "#38bdf8";

/** Divider tabs wear their own binder's leaf material (see binder.css), so the active one merges into it. */
const BINDER_TABS = [
  {
    id: "physical",
    leaf: "#2b2c31",
    accent: PHYSICAL_ACCENT,
    labelKey: "physicalCards",
    shortKey: "physicalShort",
  },
  {
    id: "pocket",
    leaf: "#15192c",
    accent: POCKET_ACCENT,
    labelKey: "pocketCards",
    shortKey: "pocketShort",
  },
] as const;

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const CARDS_QUERY = {
  cards: { query: api.cards.list, args: {} },
  settings: { query: api.siteSettings.getSiteSettings, args: {} },
};

function startBinderViewTransition(cb: () => void) {
  if (
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    try {
      const transition = (
        document as unknown as {
          startViewTransition: (fn: () => void) => {
            ready?: Promise<void>;
            finished?: Promise<void>;
            updateCallbackDone?: Promise<void>;
          };
        }
      ).startViewTransition(() => {
        flushSync(cb);
      });
      transition?.ready?.catch?.(() => {});
      transition?.finished?.catch?.(() => {});
      transition?.updateCallbackDone?.catch?.(() => {});
      return;
    } catch {
      cb();
      return;
    }
  }
  cb();
}

function getCardVtName(id: string): string {
  return `tcg-card-${id.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}

interface SheetFlipState {
  fromPage: number;
  toPage: number;
  direction: "next" | "prev";
  key: number;
}

export function CardBinder() {
  const queryResult = useQueries(CARDS_QUERY);
  const cardsData = queryResult.cards;
  const settingsData = queryResult.settings;

  const cards: CollectionCard[] =
    Array.isArray(cardsData) ? (cardsData as CollectionCard[]) : sampleCards;
  const { t } = useLanguage();

  const [binderType, setBinderType] = useState<"physical" | "pocket">("physical");
  const [status, setStatus] = useState<"owned" | "wishlist">("owned");
  const [game, setGame] = useState("all");
  const [page, setPage] = useState(0);
  const [small, setSmall] = useState(() => matchMedia("(max-width: 639px)").matches);
  const [selected, setSelected] = useState<CollectionCard | null>(null);
  const [flipState, setFlipState] = useState<SheetFlipState | null>(null);
  const [pocketCatalog, setPocketCatalog] = useState<PocketCatalogData | null>(null);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadPocketCatalog().then((data) => {
      if (data) setPocketCatalog(data);
    });
  }, []);

  const isPocket = binderType === "pocket";
  const activeConfig = isPocket ? settingsData?.pocketBinderConfig : settingsData?.binderConfig;
  const rows = Math.max(1, Math.min(10, activeConfig?.rows ?? 3));
  const cols = Math.max(1, Math.min(10, activeConfig?.columns ?? 2));
  const perSide = rows * cols;

  useEffect(() => {
    const mq = matchMedia("(max-width: 639px)");
    const change = () => {
      setSmall(mq.matches);
      setFlipState(null);
      setPage(0);
    };
    mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  // Separate Physical vs Pocket cards (default legacy/unspecified cards to physical)
  const physicalCards = (cards ?? []).filter(c => (c.binderType ?? "physical") === "physical");
  const pocketCards = (cards ?? []).filter(c => c.binderType === "pocket");
  const currentBinderCards = isPocket ? pocketCards : physicalCards;

  const physicalCount = physicalCards.length;
  const pocketCount = pocketCards.length;

  // Filter by status (Collection vs Wishlist) within the active binder
  const statusCards = currentBinderCards.filter(c => c.status === status);
  const ownedCount = currentBinderCards.filter(c => c.status === "owned").length;
  const wishlistCount = currentBinderCards.filter(c => c.status === "wishlist").length;

  const usedSlots = new Set<number>();
  statusCards.forEach(c => {
    if (typeof c.slot === "number" && c.slot >= 0) usedSlots.add(c.slot);
  });
  let nextSlot = 0;
  const cardsWithSlots = statusCards.map(c => {
    if (typeof c.slot === "number" && c.slot >= 0) return c;
    while (usedSlots.has(nextSlot)) nextSlot++;
    usedSlots.add(nextSlot);
    return { ...c, slot: nextSlot };
  });

  const filtered = cardsWithSlots
    .filter(c => (game === "all" || !game || c.game === game))
    .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
  const perPage = small ? perSide : perSide * 2;
  const maxSlot = filtered.length > 0 ? filtered.reduce((max, c) => Math.max(max, c.slot ?? 0), 0) : 0;
  const pages = Math.max(1, Math.ceil((maxSlot + 1) / perPage));
  const current = Math.min(page, pages - 1);

  const goToPage = useCallback(
    (targetPage: number) => {
      const clamped = Math.max(0, Math.min(pages - 1, targetPage));
      if (clamped === current) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setPage(clamped);
        return;
      }

      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
      const direction = clamped > current ? "next" : "prev";
      setFlipState({
        fromPage: current,
        toPage: clamped,
        direction,
        key: Date.now(),
      });
      setPage(clamped);

      flipTimerRef.current = setTimeout(() => {
        setFlipState(null);
      }, 530);
    },
    [current, pages]
  );

  const openCard = useCallback((card: CollectionCard) => {
    startBinderViewTransition(() => {
      setSelected(card);
    });
  }, []);

  const close = useCallback(() => {
    startBinderViewTransition(() => {
      setSelected(null);
    });
  }, []);

  const selectedIndex = selected ? filtered.findIndex(c => c.id === selected.id) : -1;

  const navigateModalCard = useCallback(
    (delta: -1 | 1) => {
      if (selectedIndex === -1 || filtered.length <= 1) return;
      const nextIndex = (selectedIndex + delta + filtered.length) % filtered.length;
      const nextCard = filtered[nextIndex];
      if (!nextCard) return;
      const targetCardPage = Math.floor((nextCard.slot ?? 0) / perPage);
      startBinderViewTransition(() => {
        setFlipState(null);
        if (targetCardPage !== current) {
          setPage(targetCardPage);
        }
        setSelected(nextCard);
      });
    },
    [selectedIndex, filtered, perPage, current]
  );

  // Lock body scroll and support keyboard navigation while modal is open
  useEffect(() => {
    if (!selected) return;
    const unlockScroll = lockScroll();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigateModalCard(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        navigateModalCard(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      unlockScroll();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selected, close, navigateModalCard]);

  const uniqueGames = [...new Set(currentBinderCards.map(c => c.game))].sort();

  const renderLeafContent = (
    pageIndex: number,
    side: number,
    enableCardInteractions: boolean
  ) => (
    <>
      <div className="binder-pockets">
        {Array.from({ length: perSide }, (_, slot) => {
          const globalSlot = pageIndex * perPage + side * perSide + slot;
          const card = filtered.find((c) => c.slot === globalSlot);
          const isSelectedSource = Boolean(
            enableCardInteractions && card && selected?.id === card.id
          );
          const slotIndex = side * perSide + slot;
          return (
            <div
              className={`binder-pocket group ${isSelectedSource ? "binder-pocket--active-source" : ""}`}
              key={slot}
            >
              {card ? (
                <HoloCard
                  key={`${card.id}-${card.image}-${card.foilStyle}-${card.foilArea}-${card.foilMaskImage}`}
                  card={card}
                  slotIndex={slotIndex}
                  viewTransitionName={
                    enableCardInteractions && !isSelectedSource
                      ? getCardVtName(card.id)
                      : undefined
                  }
                  onClick={enableCardInteractions ? () => openCard(card) : undefined}
                  label={`${t.binder.inspectCard} ${card.name}`}
                />
              ) : (
                <span
                  className="text-white/10 text-2xl font-light transition-all duration-200 group-hover:text-white/25 group-hover:scale-110 select-none"
                  aria-hidden="true"
                >
                  ◇
                </span>
              )}
            </div>
          );
        })}
      </div>
      <span className="block text-center text-neutral-500 text-[10px] pt-2 shrink-0">
        {String(pageIndex * (small ? 1 : 2) + side + 1).padStart(2, "0")}
      </span>
    </>
  );

  const switchBinderType = (nextType: "physical" | "pocket") => {
    if (nextType === binderType) return;
    setFlipState(null);
    startBinderViewTransition(() => {
      setBinderType(nextType);
      setPage(0);
      setGame("all");
    });
  };

  const switchStatus = (nextStatus: "owned" | "wishlist") => {
    if (nextStatus === status) return;
    setFlipState(null);
    startBinderViewTransition(() => {
      setStatus(nextStatus);
      setPage(0);
    });
  };

  const switchGame = (nextGame: string) => {
    if (nextGame === game) return;
    setFlipState(null);
    startBinderViewTransition(() => {
      setGame(nextGame);
      setPage(0);
    });
  };

  return (
    <section
      className="max-w-[1100px] my-16 sm:my-24 mx-auto"
      aria-labelledby="collection-title"
    >
      <SectionTitle
        id="collection-title"
        title={t.binder.title}
        subtitle={t.binder.subtitle}
        className="mb-10 sm:mb-12"
        classic={
          <header className="mb-10 sm:mb-12 text-center">
            <h2
              id="collection-title"
              className="font-sato text-[clamp(2rem,5vw,3.6rem)] leading-[1.1] font-bold tracking-tight"
            >
              {t.binder.title}
            </h2>
            <p className="mt-2 text-[0.95rem] text-foreground/60">{t.binder.subtitle}</p>
          </header>
        }
      />

      {/* Divider tabs (which binder) sit on the binder's top edge; view controls share the row. */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center justify-between gap-3 sm:order-2 sm:pb-2.5">
          <CoverKeyTabs
            size="md"
            label={t.binder.binderViewAria}
            value={status}
            onChange={(id) => switchStatus(id as "owned" | "wishlist")}
            className="w-auto"
            items={(["owned", "wishlist"] as const).map((value) => ({
              id: value,
              label: `${value === "owned" ? t.binder.collection : t.binder.wishlist} ${
                value === "owned" ? ownedCount : wishlistCount
              }`,
              // The first card in each list doubles as the key's little cover.
              image: currentBinderCards.find((c) => c.status === value && c.image)?.image,
            }))}
          />

          {uniqueGames.length > 1 && (
            <Select value={game} onValueChange={switchGame}>
              <SelectTrigger
                size="sm"
                className="w-auto gap-1.5 border-transparent bg-transparent text-xs text-foreground/60 shadow-none hover:bg-foreground/5 hover:text-foreground dark:bg-transparent dark:hover:bg-foreground/5"
              >
                <SelectValue placeholder={t.binder.allGames} />
              </SelectTrigger>
              <SelectContent className="bg-neutral-950 border-white/10 text-white">
                <SelectItem value="all">{t.binder.allGames}</SelectItem>
                {uniqueGames.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div
          role="tablist"
          aria-label={t.binder.binderTypeAria}
          className="relative z-10 flex items-end gap-1 pl-3 sm:order-1"
        >
          {BINDER_TABS.map((tab) => {
            const active = binderType === tab.id;
            const count = tab.id === "physical" ? physicalCount : pocketCount;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchBinderType(tab.id)}
                style={{ background: tab.leaf, ["--tab-accent" as string]: tab.accent }}
                className={cn(
                  "relative flex items-center gap-2 rounded-t-lg border border-b-0 px-4 text-[0.8rem] text-white transition-[height,color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--tab-accent)",
                  // A thin coloured strip along the top edge, like a plastic divider tab.
                  "before:absolute before:inset-x-3 before:top-0 before:h-0.5 before:rounded-b-full before:bg-(--tab-accent) before:transition-opacity",
                  active
                    ? "h-11 -mb-px border-white/10 before:opacity-100"
                    : "h-9 border-white/5 text-white/55 opacity-80 hover:text-white/85 hover:opacity-100 before:opacity-40",
                )}
              >
                <span className="sm:hidden">{t.binder[tab.shortKey]}</span>
                <span className="hidden sm:inline">{t.binder[tab.labelKey]}</span>
                <span className="text-[0.7rem] tabular-nums text-white/45">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div
          className="relative flex flex-col items-center gap-6 rounded-lg border border-white/10 px-6 py-14 text-center"
          style={{ background: BINDER_TABS.find((tab) => tab.id === binderType)?.leaf }}
        >
          <div className="grid grid-cols-3 gap-2" aria-hidden="true">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i} className="block h-[70px] w-[50px] rounded-[5px] border border-dashed border-white/15" />
            ))}
          </div>
          <p className="max-w-xs text-sm text-white/55">{t.binder.emptyMessage}</p>
        </div>
      ) : (
        <div
          className={`binder-spread ${isPocket ? "pocket-theme" : ""}`}
          key={`${binderType}-${status}-${game}-${small}-${rows}-${cols}`}
          style={{
            ["--binder-cols" as string]: cols,
            ["--binder-rows" as string]: rows,
          }}
        >
          {small ? (
            <>
              <div className="binder-leaf">
                {renderLeafContent(
                  flipState?.direction === "prev" ? flipState.fromPage : current,
                  0,
                  !flipState
                )}
              </div>
              {flipState && (
                <div
                  key={flipState.key}
                  className={`binder-turning-sheet ${
                    flipState.direction === "next"
                      ? "flip-mobile-next"
                      : "flip-mobile-prev"
                  }`}
                  aria-hidden="true"
                >
                  <div className="binder-turning-face face-front binder-leaf">
                    {renderLeafContent(
                      flipState.direction === "next"
                        ? flipState.fromPage
                        : flipState.toPage,
                      0,
                      false
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Base Left Leaf */}
              <div className="binder-leaf" key="left-leaf">
                {renderLeafContent(
                  flipState?.direction === "next" ? flipState.fromPage : current,
                  0,
                  !flipState
                )}
              </div>

              {/* Base Right Leaf */}
              <div className="binder-leaf" key="right-leaf">
                {renderLeafContent(
                  flipState?.direction === "prev" ? flipState.fromPage : current,
                  1,
                  !flipState
                )}
              </div>

              {/* 3D Turning Binder Sheet */}
              {flipState && (
                <div
                  key={flipState.key}
                  className={`binder-turning-sheet ${
                    flipState.direction === "next" ? "flip-next" : "flip-prev"
                  }`}
                  aria-hidden="true"
                >
                  <div className="binder-turning-face face-front binder-leaf">
                    {renderLeafContent(
                      flipState.fromPage,
                      flipState.direction === "next" ? 1 : 0,
                      false
                    )}
                  </div>
                  <div className="binder-turning-face face-back binder-leaf">
                    {renderLeafContent(
                      flipState.toPage,
                      flipState.direction === "next" ? 0 : 1,
                      false
                    )}
                  </div>
                </div>
              )}
            </>
          )}
          <div className="binder-rings" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </div>
      )}

      <nav className="mt-6 flex justify-center" aria-label={t.binder.pagesAria}>
        <KeyCapSocket className="max-w-full flex-wrap items-center gap-1 p-1">
          <KeyCapButton
            size="icon-sm"
            withSocket={false}
            disabled={current === 0}
            onClick={() => goToPage(current - 1)}
            aria-label={t.binder.prevPage}
            className={cn("h-9 w-9", current === 0 && "pointer-events-none cursor-not-allowed opacity-40")}
          >
            <ChevronLeft className="h-4 w-4 text-neutral-300" />
          </KeyCapButton>

          {getPageNumbers(current + 1, pages).map((p, idx) =>
            p === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                aria-hidden="true"
                className="flex h-9 w-7 select-none items-center justify-center text-xs text-neutral-500"
              >
                …
              </span>
            ) : (
              <KeyCapButton
                key={`page-${p}`}
                size="icon-sm"
                withSocket={false}
                variant={p === current + 1 ? "gold" : "dark"}
                onClick={() => goToPage(p - 1)}
                aria-label={`${t.binder.pageLabel} ${p}`}
                aria-current={p === current + 1 ? "page" : undefined}
                className={cn("h-9 w-9 text-xs font-semibold", p === current + 1 && "font-black")}
              >
                <span>{p}</span>
              </KeyCapButton>
            ),
          )}

          <KeyCapButton
            size="icon-sm"
            withSocket={false}
            disabled={current >= pages - 1}
            onClick={() => goToPage(current + 1)}
            aria-label={t.binder.nextPage}
            className={cn(
              "h-9 w-9",
              current >= pages - 1 && "pointer-events-none cursor-not-allowed opacity-40",
            )}
          >
            <ChevronRight className="h-4 w-4 text-neutral-300" />
          </KeyCapButton>
        </KeyCapSocket>
      </nav>

      {selected &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            className="binder-modal-enter fixed inset-0 w-screen h-dvh m-0 p-0 border-0 bg-[#080a10]/60 backdrop-blur-2xl backdrop-saturate-150 flex flex-col items-center justify-center overflow-hidden outline-none z-[9999]"
            onClick={close}
          >
            {selected.image && (
              <div
                className="absolute w-[min(520px,90vw)] aspect-[0.718] bg-cover bg-center blur-[72px] saturate-190 opacity-40 pointer-events-none scale-110 z-0 transition-all duration-300"
                style={{ backgroundImage: `url("${selected.image}")` }}
                aria-hidden="true"
              />
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                close();
              }}
              aria-label={t.binder.closeModal}
              autoFocus
              className="fixed top-7 right-7 w-11 h-11 rounded-full grid place-items-center bg-white/8 border border-white/18 text-white cursor-pointer backdrop-blur-md transition-all duration-200 hover:bg-white/20 hover:border-white/40 hover:scale-108 active:scale-95 z-[10000]"
            >
              <X size={20} />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateModalCard(-1);
                  }}
                  aria-label={t.binder.prevCard}
                  className="fixed bottom-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 left-[calc(50%-60px)] sm:left-6 w-11 h-11 rounded-full grid place-items-center bg-white/8 border border-white/18 text-white cursor-pointer backdrop-blur-md transition-all duration-200 hover:bg-white/20 hover:border-white/40 hover:scale-108 active:scale-95 z-[10000]"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateModalCard(1);
                  }}
                  aria-label={t.binder.nextCard}
                  className="fixed bottom-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 right-[calc(50%-60px)] sm:right-6 w-11 h-11 rounded-full grid place-items-center bg-white/8 border border-white/18 text-white cursor-pointer backdrop-blur-md transition-all duration-200 hover:bg-white/20 hover:border-white/40 hover:scale-108 active:scale-95 z-[10000]"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            <div
              className="relative z-10 flex flex-col items-center justify-center p-6 select-none"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const pocket3D = resolvePocket3DForCard(selected, pocketCatalog);
                if (pocket3D) {
                  return (
                    <Pocket3DModalCard
                      key={`modal-3d-${selected.id}-${pocket3D.cardId}-${pocket3D.exp}`}
                      card={selected}
                      cardId={pocket3D.cardId}
                      exp={pocket3D.exp}
                      lang={pocket3D.lang}
                      viewTransitionName={getCardVtName(selected.id)}
                    />
                  );
                }
                return (
                  <HoloCard
                    key={`modal-${selected.id}-${selected.image}-${selected.foilStyle}-${selected.foilArea}-${selected.foilMaskImage}`}
                    card={selected}
                    isModal={true}
                    viewTransitionName={getCardVtName(selected.id)}
                  />
                );
              })()}
              {(() => {
                const pocket3D = resolvePocket3DForCard(selected, pocketCatalog);
                const finish = pocket3D
                  ? `${t.binder.model3d} (${pocket3D.exp})`
                  : selected.foil && selected.foilStyle !== "none"
                    ? `${capitalize(selected.foilStyle ?? "cosmos")} ${t.binder.holoSuffix}`
                    : null;
                return (
                  <div className="binder-meta-enter relative z-10 mt-6 mb-16 sm:mb-0 text-center">
                    <p className="text-lg font-semibold text-white">{selected.name}</p>
                    <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-xs">
                      <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-white/70">
                        {selected.game}
                      </span>
                      {finish && (
                        <span
                          className="rounded-full border px-2.5 py-1"
                          style={{
                            color: pocket3D ? POCKET_ACCENT : PHYSICAL_ACCENT,
                            borderColor: `color-mix(in srgb, ${pocket3D ? POCKET_ACCENT : PHYSICAL_ACCENT} 40%, transparent)`,
                          }}
                        >
                          {finish}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
