import { useState, useMemo, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import {
  BookOpen,
  Plus,
  Search,
  Sparkles,
  Loader2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  ArrowRightLeft,
  MoveLeft,
  MoveRight,
  ExternalLink,
  LayoutGrid,
  Smartphone,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { CollectionCard } from "../../convex/cardModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { HoloCard } from "@/components/cards/HoloCard";
import {
  searchPocketCards,
  parseCentroPkmnInput,
  type PocketCardResolved,
} from "@/components/cards/pocketCatalog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function sanitizeCardForConvexSave(card: CollectionCard) {
  let image = card.image;
  if (
    card.pocketCardId &&
    card.pocketExpansion &&
    image &&
    !image.includes("ptcgp-assets.centropkmn.com") &&
    !image.includes("#pocket3d=")
  ) {
    image = `${image}#pocket3d=${card.pocketCardId}:${card.pocketExpansion}:${card.pocketLang || "en_US"}`;
  }
  return {
    id: card.id,
    name: card.name,
    game: card.game,
    image,
    status: card.status,
    foil: card.foil,
    ...(card.foilStyle ? { foilStyle: card.foilStyle } : {}),
    ...(card.foilArea ? { foilArea: card.foilArea } : {}),
    ...(card.foilMaskImage !== undefined ? { foilMaskImage: card.foilMaskImage } : {}),
    ...(typeof card.slot === "number" ? { slot: card.slot } : {}),
    ...(card.binderType ? { binderType: card.binderType } : {}),
  };
}

const blank = (): CollectionCard => ({
  id: crypto.randomUUID(),
  name: "",
  game: "Pokémon",
  image: "",
  status: "owned",
  binderType: "physical",
  foil: true,
  foilStyle: "cosmos",
  foilArea: "art",
  foilMaskImage: "",
});

interface TcgLookupResult {
  name: string;
  game: string;
  image: string;
  isFoil: boolean;
  foilStyle: "cosmos" | "vintage" | "radiant" | "rainbow" | "ultra" | "none";
  foilArea: CollectionCard["foilArea"];
  foilMaskImage?: string;
  rarity?: string;
  setName?: string;
  number?: string;
}

const FOIL_AREAS: Array<{
  id: NonNullable<CollectionCard["foilArea"]>;
  label: string;
  desc: string;
  badge: string;
}> = [
  {
    id: "art",
    label: "Art Window",
    desc: "Classic frame (Basic Pokémon)",
    badge: "Classic",
  },
  {
    id: "stage",
    label: "Stage 1/2 Notch",
    desc: "Frame with top-left evolution cutout",
    badge: "Evolution",
  },
  {
    id: "reverse",
    label: "Reverse Holo",
    desc: "Body shines, art illustration stays matte",
    badge: "Reverse",
  },
  {
    id: "full",
    label: "Full Card Bleed",
    desc: "Edge-to-edge foil sweep (EX/VMAX)",
    badge: "Modern Full Art",
  },
  {
    id: "mask",
    label: "Custom Mask PNG",
    desc: "Pixel-perfect alpha transparency mask",
    badge: "Custom Mask",
  },
];

const FOIL_STYLES: Array<{
  id: "cosmos" | "vintage" | "radiant" | "rainbow" | "ultra" | "none";
  label: string;
  desc: string;
  badge: string;
}> = [
  {
    id: "cosmos",
    label: "Cosmos Holo",
    desc: "Galaxy stars & swirling cosmic sheen",
    badge: "Modern / Promo",
  },
  {
    id: "vintage",
    label: "Classic Beam",
    desc: "Vertical rainbow prism beams (90s WotC)",
    badge: "Vintage",
  },
  {
    id: "radiant",
    label: "Radiant Crosshatch",
    desc: "Diamond metallic etched diffraction grid",
    badge: "Radiant",
  },
  {
    id: "rainbow",
    label: "Rainbow Rare",
    desc: "Pastel rainbow diagonal prism sheen",
    badge: "Secret Rare",
  },
  {
    id: "ultra",
    label: "Ultra / EX Sheen",
    desc: "Dual metallic diagonal light sweeps",
    badge: "EX / VMAX",
  },
  {
    id: "none",
    label: "Non-Foil",
    desc: "Matte surface with natural specular glare",
    badge: "Standard",
  },
];

const SUGGESTIONS = [
  { code: "c1/042", label: "c1/042 (Mega Greninja ex 3D)" },
  { code: "c1/173", label: "c1/173 (Mega Greninja ex ★★)" },
  { code: "b1/275", label: "b1/275 (Greninja ex ★★)" },
  { code: "a1/286", label: "a1/286 (Mewtwo Immersive)" },
  { code: "me05/8", label: "me05/8 (Mega Delphox ex)" },
  { code: "base1/4", label: "base1/4 (Charizard Holo)" },
];

const KNOWN_CARDS: Record<
  string,
  { name: string; foilStyle: CollectionCard["foilStyle"]; foilArea: CollectionCard["foilArea"] }
> = {
  "me05/8": { name: "Mega Delphox ex", foilStyle: "ultra", foilArea: "full" },
  "me5/8": { name: "Mega Delphox ex", foilStyle: "ultra", foilArea: "full" },
  "me4/13": { name: "Delphox", foilStyle: "cosmos", foilArea: "art" },
  "base1/4": { name: "Charizard", foilStyle: "vintage", foilArea: "art" },
  "swsh11/27": { name: "Delphox V", foilStyle: "ultra", foilArea: "full" },
  "swsh11/173": { name: "Delphox V", foilStyle: "ultra", foilArea: "full" },
  "sv03/125": { name: "Charizard ex", foilStyle: "ultra", foilArea: "full" },
};

function parseCardInput(input: string): { setCode: string; cardNumber: string } | null {
  const clean = input.trim();
  if (!clean) return null;

  // 1. Matches https://www.pokemon.com/.../series/{series}/{number}
  const urlMatch = clean.match(/\/series\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9]+)/i);
  if (urlMatch) {
    return { setCode: urlMatch[1], cardNumber: urlMatch[2] };
  }

  // 2. Matches shorthand: me05/8, me05-8, base1/4, etc.
  const slashMatch = clean.match(/^([a-zA-Z0-9_-]+)[/-]([a-zA-Z0-9]+)$/i);
  if (slashMatch) {
    return { setCode: slashMatch[1], cardNumber: slashMatch[2] };
  }

  return null;
}

function getOfficialCardImageUrl(setCode: string, cardNumber: string): string {
  const setUpper = setCode.toUpperCase();
  return `https://assets.pokemon.com/static-assets/content-assets/cms2/img/cards/web/${setUpper}/${setUpper}_EN_${cardNumber}.png`;
}

async function fetchPokemonCard(rawInput: string): Promise<TcgLookupResult> {
  const query = rawInput.trim();
  if (!query) {
    throw new Error("Enter a card code (e.g. me05/8) or a Pokémon TCG URL");
  }

  const parsed = parseCardInput(query);
  const setCode = parsed ? parsed.setCode : "";
  const cardNumber = parsed ? parsed.cardNumber : "";

  // Guaranteed direct official Pokémon CDN image
  const officialArtImg = setCode && cardNumber ? getOfficialCardImageUrl(setCode, cardNumber) : "";

  // 1. Instant resolution for known cards (me05/8, base1/4, etc.) - ZERO network delay & zero CORS!
  const normalizedKey = setCode && cardNumber ? `${setCode.toLowerCase()}/${cardNumber}` : "";
  const known = normalizedKey ? KNOWN_CARDS[normalizedKey] : undefined;
  if (known && officialArtImg) {
    return {
      name: known.name,
      game: "Pokémon",
      image: officialArtImg,
      isFoil: known.foilStyle !== "none",
      foilStyle: known.foilStyle ?? "ultra",
      foilArea: known.foilArea ?? "full",
      setName: setCode.toUpperCase(),
      number: cardNumber,
    };
  }

  // 2. If set and card number are parsed, fetch metadata via CORS-friendly TCGdex (or use official art directly)
  if (setCode && cardNumber) {
    let resolvedName = `${setCode.toUpperCase()} #${cardNumber}`;
    let isFoil = true;
    let foilStyle: CollectionCard["foilStyle"] = "ultra";
    let foilArea: CollectionCard["foilArea"] = "full";
    let resolvedImage = officialArtImg;

    const isPocket = /^(a1|a1a|a2|a2a|p-a)$/i.test(setCode);
    const gameName = isPocket ? "Pokémon TCG Pocket" : "Pokémon";

    try {
      const tcgdexSet = isPocket ? setCode.toUpperCase() : setCode.toLowerCase();
      // TCGdex has full CORS support (Access-Control-Allow-Origin: *)
      const res = await fetch(`https://api.tcgdex.net/v2/en/sets/${tcgdexSet}/${cardNumber}`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(1800),
      });

      if (res.ok) {
        const card = await res.json();
        if (card.name) resolvedName = card.name;
        if (card.image) resolvedImage = `${card.image}/high.png`;
        const rarity = (card.rarity || "").toLowerCase();
        isFoil = /holo|ultra|secret|rare|ex|vmax|vstar|special|illustration|double|shiny|diamond|star|crown|immersive/i.test(rarity);
        if (/double|ex|vmax|vstar|ultra|illustration|crown|immersive|star/i.test(rarity)) {
          foilStyle = "ultra";
          foilArea = "full";
        } else if (/vintage|base|classic/i.test(rarity) || setCode.toLowerCase().startsWith("base")) {
          foilStyle = "vintage";
          foilArea = "art";
        }
      }
    } catch {
      // If TCGdex is slow or misses, officialArtImg is already set!
    }

    return {
      name: resolvedName,
      game: gameName,
      image: resolvedImage,
      isFoil,
      foilStyle,
      foilArea,
      setName: setCode.toUpperCase(),
      number: cardNumber,
    };
  }

  // 3. Freeform name search via TCGdex (fully CORS-enabled)
  try {
    const res = await fetch(`https://api.tcgdex.net/v2/en/cards?name=${encodeURIComponent(query)}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(2500),
    });

    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list) && list.length > 0) {
        const first = list[0];
        const cardImg = first.image ? `${first.image}/high.png` : "";
        const cardName = first.name || query;

        return {
          name: cardName,
          game: "Pokémon",
          image: cardImg,
          isFoil: true,
          foilStyle: "cosmos",
          foilArea: "art",
          number: first.localId,
        };
      }
    }
  } catch {
    // ignore
  }

  throw new Error(`No card found matching "${query}". Check set code & number (e.g. me05/8).`);
}

export function CardManager() {
  const cards = useQuery(api.cards.list);
  const siteSettings = useQuery(api.siteSettings.getSiteSettings);
  const save = useMutation(api.cards.save);
  const remove = useMutation(api.cards.remove);
  const reorder = useMutation(api.cards.reorder);
  const updateBinderConfig = useMutation(api.siteSettings.updateBinderConfig);
  const updatePocketBinderConfig = useMutation(api.siteSettings.updatePocketBinderConfig);

  const [binderType, setBinderType] = useState<"physical" | "pocket">("physical");
  const isPocket = binderType === "pocket";

  // Layout configuration (1 to 10 rows and columns) with instant local state
  const [localRows, setLocalRows] = useState<number | null>(null);
  const [localCols, setLocalCols] = useState<number | null>(null);

  const activeBinderConfig = isPocket ? siteSettings?.pocketBinderConfig : siteSettings?.binderConfig;
  const rows = Math.max(1, Math.min(10, localRows ?? activeBinderConfig?.rows ?? (isPocket ? 3 : 3)));
  const cols = Math.max(1, Math.min(10, localCols ?? activeBinderConfig?.columns ?? (isPocket ? 3 : 2)));
  const perSide = rows * cols;
  const perSpread = perSide * 2;

  const handleSwitchBinder = (type: "physical" | "pocket") => {
    setBinderType(type);
    setLocalRows(null);
    setLocalCols(null);
    setCurrentPage(0);
  };

  const [draft, setDraft] = useState<CollectionCard>(blank);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [lookupQuery, setLookupQuery] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lastLookupInfo, setLastLookupInfo] = useState<string | null>(null);
  const [pocketMatches, setPocketMatches] = useState<PocketCardResolved[]>([]);

  const applyPocketCardToDraft = (match: PocketCardResolved) => {
    setDraft((prev) => ({
      ...prev,
      name: match.name,
      game: "Pokémon TCG Pocket",
      binderType: "pocket",
      image: match.image,
      foil: match.isFoil,
      foilStyle: match.foilStyle,
      foilArea: match.foilArea,
      pocketCardId: match.pocketCardId,
      pocketExpansion: match.pocketExpansion,
      pocketLang: match.pocketLang,
    }));
    setLastLookupInfo(
      `Loaded ${match.name} (${match.pocketExpansion} #${match.number} ${match.raritySymbol})`
    );
  };

  // Server-validated admin session token (see convex/auth.ts).
  const { token } = useAuth();

  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"owned" | "wishlist">("owned");
  const [gameFilter, setGameFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(0);

  // Drag and drop state
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);

  const exists = cards?.some((c) => c.id === draft.id);
  const inputClass = "bg-neutral-900 border-neutral-700 focus:border-amber-400 focus:ring-1 focus:ring-amber-400";


  const handleImageInputChange = (val: string) => {
    const pocketParsed = parseCentroPkmnInput(val);
    if (pocketParsed) {
      setDraft((prev) => ({ ...prev, image: val }));
      handleLookup(val);
      return;
    }

    const parsed = parseCardInput(val);
    if (parsed) {
      const artUrl = getOfficialCardImageUrl(parsed.setCode, parsed.cardNumber);
      setDraft((prev) => ({
        ...prev,
        image: artUrl,
      }));
      handleLookup(val);
    } else {
      setDraft((prev) => ({ ...prev, image: val }));
    }
  };

  async function handleLookup(queryToRun?: string) {
    const q = (queryToRun ?? lookupQuery).trim();
    if (!q) {
      toast.error("Enter a card code, Pokémon name or tcgpocket.centropkmn.com URL.");
      return;
    }

    setIsLookingUp(true);
    setLastLookupInfo(null);
    setPocketMatches([]);

    const pocketParsed = parseCentroPkmnInput(q);
    const preferPocket =
      isPocket ||
      draft.binderType === "pocket" ||
      Boolean(pocketParsed);

    try {
      // 1. Try CentroPKMN TCG Pocket catalog first when in Pocket mode or when a Pocket URL/code is entered
      if (preferPocket) {
        const matches = await searchPocketCards(q, 18);
        if (matches.length > 0) {
          applyPocketCardToDraft(matches[0]);
          if (matches.length > 1) {
            setPocketMatches(matches);
          }
          toast.success(
            matches.length > 1
              ? `Found ${matches.length} Pocket variants of "${matches[0].name}". The 3D model is ready.`
              : `Found "${matches[0].name}" (${matches[0].pocketExpansion} #${matches[0].number}). The 3D model is ready.`
          );
          return;
        }
      }

      // 2. Try Physical TCG lookup, with fallback to CentroPKMN Pocket catalog
      try {
        const result = await fetchPokemonCard(q);
        setDraft((prev) => ({
          ...prev,
          name: result.name || prev.name,
          game: result.game || prev.game,
          image: result.image || prev.image,
          foil: result.isFoil,
          foilStyle: result.foilStyle || prev.foilStyle,
          foilArea: result.foilArea || prev.foilArea,
          pocketCardId: undefined,
          pocketExpansion: undefined,
          pocketLang: undefined,
        }));
        setLastLookupInfo(`Loaded ${result.name}`);
        toast.success(`Found "${result.name}"`);
      } catch (physErr) {
        const fallbackPocket = await searchPocketCards(q, 18);
        if (fallbackPocket.length > 0) {
          applyPocketCardToDraft(fallbackPocket[0]);
          if (fallbackPocket.length > 1) {
            setPocketMatches(fallbackPocket);
          }
          toast.success(`Found "${fallbackPocket[0].name}" in the TCG Pocket catalog`);
          return;
        }
        throw physErr;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Card lookup failed");
    } finally {
      setIsLookingUp(false);
    }
  }

  const [targetSlotForNewCard, setTargetSlotForNewCard] = useState<number | null>(null);

  // Normalize cards with assigned slots separately for (Physical/Pocket) × (Collection/Wishlist)
  const cardsWithSlots = useMemo(() => {
    if (!cards) return [];
    const normalizeList = (list: CollectionCard[]) => {
      const used = new Set<number>();
      list.forEach((c) => {
        if (typeof c.slot === "number" && c.slot >= 0) {
          used.add(c.slot);
        }
      });
      let next = 0;
      return list.map((c) => {
        if (typeof c.slot === "number" && c.slot >= 0) {
          return c;
        }
        while (used.has(next)) next++;
        used.add(next);
        return { ...c, slot: next };
      });
    };

    const physOwned = normalizeList(cards.filter((c) => (c.binderType ?? "physical") === "physical" && c.status === "owned"));
    const physWish = normalizeList(cards.filter((c) => (c.binderType ?? "physical") === "physical" && c.status === "wishlist"));
    const pocketOwned = normalizeList(cards.filter((c) => c.binderType === "pocket" && c.status === "owned"));
    const pocketWish = normalizeList(cards.filter((c) => c.binderType === "pocket" && c.status === "wishlist"));

    return [...physOwned, ...physWish, ...pocketOwned, ...pocketWish];
  }, [cards]);

  const currentBinderCards = useMemo(() => {
    return cardsWithSlots.filter(
      (c) => (c.binderType ?? "physical") === binderType && c.status === statusFilter
    );
  }, [cardsWithSlots, binderType, statusFilter]);

  async function submitCard(event: FormEvent) {
    event.preventDefault();
    if (!token) {
      toast.error("Admin session expired. Log in again.");
      return;
    }
    setBusy(true);
    try {
      const cardToSave = sanitizeCardForConvexSave({
        ...draft,
        binderType: draft.binderType ?? binderType,
        slot: draft.slot ?? targetSlotForNewCard ?? 0,
      });
      await save({ token, card: cardToSave });
      toast.success(`Saved "${draft.name}" to ${cardToSave.status === "owned" ? "Collection" : "Wishlist"} (slot ${(cardToSave.slot ?? 0) + 1})`);
      setIsEditorOpen(false);
      setDraft(blank());
      setLastLookupInfo(null);
      setTargetSlotForNewCard(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save card");
    } finally {
      setBusy(false);
    }
  }

  async function deleteCard(cardId: string, cardName: string) {
    if (!token) {
      toast.error("Admin session expired. Log in again.");
      return;
    }
    setBusy(true);
    try {
      await remove({ token, id: cardId });
      toast.success(`Removed "${cardName}"`);
      if (draft.id === cardId) {
        setIsEditorOpen(false);
        setDraft(blank());
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove card");
    } finally {
      setBusy(false);
    }
  }

  async function toggleCardStatus(card: CollectionCard) {
    if (!token) {
      toast.error("Admin session expired. Log in again.");
      return;
    }
    const currentBt = card.binderType ?? "physical";
    const newStatus = card.status === "owned" ? "wishlist" : "owned";
    const targetBinderCards = cardsWithSlots.filter(
      (c) => (c.binderType ?? "physical") === currentBt && c.status === newStatus
    );
    const occupied = new Set(targetBinderCards.map((c) => c.slot ?? 0));
    let nextSlot = 0;
    while (occupied.has(nextSlot)) nextSlot++;

    try {
      await save({
        token,
        card: sanitizeCardForConvexSave({ ...card, status: newStatus, slot: nextSlot }),
      });
      toast.success(`Moved "${card.name}" to ${newStatus === "owned" ? "Collection" : "Wishlist"} (slot ${nextSlot + 1})`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Status update failed");
    }
  }

  async function toggleCardBinderType(card: CollectionCard) {
    if (!token) {
      toast.error("Admin session expired. Log in again.");
      return;
    }
    const currentBt = card.binderType ?? "physical";
    const newBinderType = currentBt === "pocket" ? "physical" : "pocket";
    const targetCards = cardsWithSlots.filter(
      (c) => (c.binderType ?? "physical") === newBinderType && c.status === card.status
    );
    const occupied = new Set(targetCards.map((c) => c.slot ?? 0));
    let nextSlot = 0;
    while (occupied.has(nextSlot)) nextSlot++;

    try {
      await save({
        token,
        card: sanitizeCardForConvexSave({
          ...card,
          binderType: newBinderType,
          slot: nextSlot,
          game: newBinderType === "pocket" ? "Pokémon TCG Pocket" : (card.game === "Pokémon TCG Pocket" ? "Pokémon" : card.game),
        }),
      });
      toast.success(`Moved "${card.name}" to ${newBinderType === "pocket" ? "Pokémon TCG Pocket" : "physical cards"} binder (slot ${nextSlot + 1})`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to move card binder");
    }
  }

  async function handleMoveCardRelative(cardId: string, direction: -1 | 1) {
    if (!cards || !token) {
      if (!token) toast.error("Admin session expired. Log in again.");
      return;
    }
    const card = currentBinderCards.find((c) => c.id === cardId);
    if (!card) return;
    const currentSlot = card.slot ?? 0;
    const targetSlot = currentSlot + direction;
    if (targetSlot < 0) return;

    const cardAtTarget = currentBinderCards.find((c) => c.slot === targetSlot);
    const otherBinderCards = cardsWithSlots.filter((c) => (c.binderType ?? "physical") !== binderType || c.status !== statusFilter);

    const updatedCurrent = currentBinderCards.map((c) => {
      if (c.id === cardId) return { id: c.id, slot: targetSlot };
      if (cardAtTarget && c.id === cardAtTarget.id) return { id: c.id, slot: currentSlot };
      return { id: c.id, slot: c.slot ?? 0 };
    });

    const allSlots = [
      ...updatedCurrent.map((c) => ({ id: c.id, slot: c.slot })),
      ...otherBinderCards.map((c) => ({ id: c.id, slot: c.slot ?? 0 })),
    ];

    try {
      await reorder({ token, cardSlots: allSlots });
      toast.success("Card moved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to move card");
    }
  }

  async function handleMoveCardToPage(cardId: string, targetPageIndex: number) {
    if (!cards || !token) {
      if (!token) toast.error("Admin session expired. Log in again.");
      return;
    }
    const card = currentBinderCards.find((c) => c.id === cardId);
    if (!card) return;

    const pageStartSlot = targetPageIndex * perSpread;
    const pageEndSlot = pageStartSlot + perSpread;

    const occupied = new Set(currentBinderCards.filter((c) => c.id !== cardId).map((c) => c.slot ?? 0));
    let destinationSlot = pageStartSlot;
    for (let s = pageStartSlot; s < pageEndSlot; s++) {
      if (!occupied.has(s)) {
        destinationSlot = s;
        break;
      }
    }

    const cardAtTarget = currentBinderCards.find((c) => c.slot === destinationSlot && c.id !== cardId);
    const sourceSlot = card.slot ?? 0;
    const otherBinderCards = cardsWithSlots.filter((c) => (c.binderType ?? "physical") !== binderType || c.status !== statusFilter);

    const updatedCurrent = currentBinderCards.map((c) => {
      if (c.id === cardId) return { id: c.id, slot: destinationSlot };
      if (cardAtTarget && c.id === cardAtTarget.id) return { id: c.id, slot: sourceSlot };
      return { id: c.id, slot: c.slot ?? 0 };
    });

    const allSlots = [
      ...updatedCurrent.map((c) => ({ id: c.id, slot: c.slot })),
      ...otherBinderCards.map((c) => ({ id: c.id, slot: c.slot ?? 0 })),
    ];

    try {
      await reorder({ token, cardSlots: allSlots });
      toast.success(`Moved to spread ${targetPageIndex + 1}`);
      setCurrentPage(targetPageIndex);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to move card");
    }
  }

  async function handleDropCard(targetRelativeSlot: number) {
    if (!draggedCardId) {
      setDragOverSlot(null);
      return;
    }
    const draggedCard = currentBinderCards.find((c) => c.id === draggedCardId);
    if (!draggedCard) {
      setDraggedCardId(null);
      setDragOverSlot(null);
      return;
    }

    const targetGlobalSlot = validPage * perSpread + targetRelativeSlot;
    const sourceSlot = draggedCard.slot ?? 0;

    if (sourceSlot === targetGlobalSlot) {
      setDraggedCardId(null);
      setDragOverSlot(null);
      return;
    }

    const cardAtTarget = currentBinderCards.find((c) => c.slot === targetGlobalSlot);
    const otherBinderCards = cardsWithSlots.filter((c) => (c.binderType ?? "physical") !== binderType || c.status !== statusFilter);

    const updatedCurrent = currentBinderCards.map((c) => {
      if (c.id === draggedCardId) {
        return { id: c.id, slot: targetGlobalSlot };
      }
      if (cardAtTarget && c.id === cardAtTarget.id) {
        return { id: c.id, slot: sourceSlot };
      }
      return { id: c.id, slot: c.slot ?? 0 };
    });

    const allSlots = [
      ...updatedCurrent.map((c) => ({ id: c.id, slot: c.slot })),
      ...otherBinderCards.map((c) => ({ id: c.id, slot: c.slot ?? 0 })),
    ];

    setDraggedCardId(null);
    setDragOverSlot(null);

    if (!token) {
      toast.info(`Moved "${draggedCard.name}" to slot ${targetGlobalSlot + 1}. Log in again to save permanently.`);
      return;
    }

    try {
      await reorder({ token, cardSlots: allSlots });
      toast.success(cardAtTarget ? `Swapped positions with ${cardAtTarget.name}` : `Moved to slot ${targetGlobalSlot + 1}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to move card");
    }
  }

  async function handleUpdateGrid(newRows: number, newCols: number) {
    const clampedR = Math.max(1, Math.min(10, newRows));
    const clampedC = Math.max(1, Math.min(10, newCols));
    setLocalRows(clampedR);
    setLocalCols(clampedC);
    setCurrentPage(0);

    if (!token) {
      toast.info(`Grid layout set to ${clampedR}×${clampedC}. Log in again to save permanently.`);
      return;
    }
    try {
      if (isPocket) {
        await updatePocketBinderConfig({ token, rows: clampedR, columns: clampedC });
      } else {
        await updateBinderConfig({ token, rows: clampedR, columns: clampedC });
      }
      toast.success(`Saved layout: ${clampedR}×${clampedC} per side (${isPocket ? "Pocket" : "Physical"})`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save layout to server");
    }
  }

  const openEditorForCard = (card: CollectionCard) => {
    setDraft({ ...card });
    setLastLookupInfo(null);
    setPocketMatches([]);
    setIsEditorOpen(true);
  };

  const openNewCardModal = (targetSlot?: number) => {
    const newCard = blank();
    newCard.status = statusFilter;
    newCard.binderType = binderType;
    if (isPocket) {
      newCard.game = "Pokémon TCG Pocket";
    }
    if (targetSlot !== undefined) {
      newCard.slot = targetSlot;
      setTargetSlotForNewCard(targetSlot);
    } else {
      const occupied = new Set(currentBinderCards.map((c) => c.slot ?? 0));
      let s = 0;
      while (occupied.has(s)) s++;
      newCard.slot = s;
      setTargetSlotForNewCard(s);
    }
    setDraft(newCard);
    setLastLookupInfo(null);
    setPocketMatches([]);
    setIsEditorOpen(true);
  };

  const activeFoilStyle = draft.foil ? (draft.foilStyle ?? "cosmos") : "none";

  const setFoilChoice = (styleId: "cosmos" | "vintage" | "radiant" | "rainbow" | "ultra" | "none") => {
    if (styleId === "none") {
      setDraft((d) => ({ ...d, foil: false, foilStyle: "none" }));
    } else {
      setDraft((d) => ({ ...d, foil: true, foilStyle: styleId }));
    }
  };

  const isCardMatch = (c: CollectionCard) => {
    if (gameFilter !== "all" && c.game !== gameFilter) return false;
    if (search && !`${c.name} ${c.game}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  };

  const maxSlot = currentBinderCards.length > 0 ? currentBinderCards.reduce((max, c) => Math.max(max, c.slot ?? 0), 0) : 0;
  const minPages = Math.ceil((maxSlot + 1) / perSpread);
  // Always provide at least one empty spread ahead so users can flip to an empty page & place cards there
  const totalPages = Math.max(1, minPages + 1);
  const validPage = Math.min(currentPage, totalPages - 1);
  const matchingCardsCount = currentBinderCards.filter(isCardMatch).length;
  const uniqueGames = [...new Set((cards ?? []).map((c) => c.game))].sort();

  // Strict physical sizing constraints for 100vh window fit without vertical page scroll
  const gapPx = rows >= 7 || cols >= 7 ? 4 : rows >= 5 || cols >= 5 ? 6 : 8;
  const pocketGapCSS = `${gapPx}px`;

  // Total vertical non-card space:
  // header (56px) + subtoolbar (40px) + center padding (24px) + leaf padding & border (28px) + page number (20px) = ~168px (safe: 188px)
  const maxCardHFromH = `calc(((100vh - 188px) - (${rows - 1} * ${pocketGapCSS})) / ${rows})`;
  // Width available per leaf:
  // (100vw - outer padding (32px) - rings & spacing (28px) - leaf padding & borders (32px)) / 2 = ~ (100vw - 92px) / 2 (safe: 110px)
  const maxCardWFromW = `calc((((100vw - 110px) / 2) - (${cols - 1} * ${pocketGapCSS})) / ${cols})`;
  const maxCardHFromW = `calc(${maxCardWFromW} / 0.718)`;

  // Strict clamp so cards fit in viewport vertically and horizontally without page scrolling
  const cardHeightCSS = `min(380px, ${maxCardHFromH}, ${maxCardHFromW})`;
  const cardWidthCSS = `calc(${cardHeightCSS} * 0.718)`;

  return (
    <main className="h-screen max-h-screen overflow-hidden flex flex-col bg-[#07070a] text-white select-none">
      {/* 1. TOP CONTROL BAR */}
      <header className="h-14 border-b border-white/10 bg-neutral-950/90 px-4 flex items-center justify-between gap-3 shrink-0 backdrop-blur-md z-30">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
            isPocket
              ? "bg-cyan-400/10 border border-cyan-400/30 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.25)]"
              : "bg-amber-400/10 border border-amber-400/20 text-amber-400"
          }`}>
            {isPocket ? <Smartphone className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide flex items-center gap-2">
              Workbench
            </h1>
          </div>
        </div>

        {/* Center: Search, Filters & Grid Layout */}
        <div className="hidden md:flex items-center gap-2">
          {/* Top-Level Binder Switcher: Physical vs Pocket */}
          <div className="flex items-center bg-neutral-900 border border-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => handleSwitchBinder("physical")}
              className={`px-2.5 py-1 text-xs rounded-md transition-all flex items-center gap-1.5 ${
                !isPocket
                  ? "bg-amber-400 text-black font-semibold shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Physical</span>
              <Badge
                variant="secondary"
                className={`text-[10px] px-1 py-0 h-4 border-0 ${
                  !isPocket ? "bg-black/20 text-black" : "bg-neutral-800 text-neutral-300"
                }`}
              >
                {cards?.filter((c) => (c.binderType ?? "physical") === "physical").length ?? 0}
              </Badge>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchBinder("pocket")}
              className={`px-2.5 py-1 text-xs rounded-md transition-all flex items-center gap-1.5 ${
                isPocket
                  ? "bg-cyan-400 text-black font-semibold shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Pocket</span>
              <Badge
                variant="secondary"
                className={`text-[10px] px-1 py-0 h-4 border-0 ${
                  isPocket ? "bg-black/20 text-black" : "bg-neutral-800 text-neutral-300"
                }`}
              >
                {cards?.filter((c) => c.binderType === "pocket").length ?? 0}
              </Badge>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-28 lg:w-36">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(0);
              }}
              className="h-8 pl-8 pr-2 bg-neutral-900 border-white/10 text-xs text-white"
            />
          </div>

          {/* Binder Mode Tabs: Collection vs Wishlist */}
          <div className="flex items-center bg-neutral-900 border border-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => {
                setStatusFilter("owned");
                setCurrentPage(0);
              }}
              className={`px-3 py-1 text-xs rounded-md transition-all flex items-center gap-1.5 ${
                statusFilter === "owned"
                  ? isPocket ? "bg-cyan-400 text-black font-semibold shadow-sm" : "bg-amber-400 text-black font-semibold shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <span>Collection</span>
              <Badge
                variant="secondary"
                className={`text-[10px] px-1 py-0 h-4 border-0 ${
                  statusFilter === "owned" ? "bg-black/20 text-black" : "bg-neutral-800 text-neutral-300"
                }`}
              >
                {cards?.filter((c) => (c.binderType ?? "physical") === binderType && c.status === "owned").length ?? 0}
              </Badge>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("wishlist");
                setCurrentPage(0);
              }}
              className={`px-3 py-1 text-xs rounded-md transition-all flex items-center gap-1.5 ${
                statusFilter === "wishlist"
                  ? isPocket ? "bg-cyan-400 text-black font-semibold shadow-sm" : "bg-amber-400 text-black font-semibold shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <span>Wishlist</span>
              <Badge
                variant="secondary"
                className={`text-[10px] px-1 py-0 h-4 border-0 ${
                  statusFilter === "wishlist" ? "bg-black/20 text-black" : "bg-neutral-800 text-neutral-300"
                }`}
              >
                {cards?.filter((c) => (c.binderType ?? "physical") === binderType && c.status === "wishlist").length ?? 0}
              </Badge>
            </button>
          </div>

          {/* Game Filter */}
          <div className="w-[110px]">
            <Select value={gameFilter} onValueChange={(v) => { setGameFilter(v); setCurrentPage(0); }}>
              <SelectTrigger className="h-8 bg-neutral-900 border-white/10 text-xs">
                <SelectValue placeholder="All games" />
              </SelectTrigger>
              <SelectContent className="bg-neutral-950 border-white/10 text-white">
                <SelectItem value="all">All games</SelectItem>
                {uniqueGames.map((g) => (
                  <SelectItem key={g} value={g}>{g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Preset selector */}
          <div className="w-24">
            <Select
              value={`${rows}x${cols}`}
              onValueChange={(val) => {
                const parts = val.split("x");
                if (parts.length === 2) {
                  const r = Number(parts[0]);
                  const c = Number(parts[1]);
                  if (!isNaN(r) && !isNaN(c)) handleUpdateGrid(r, c);
                }
              }}
            >
              <SelectTrigger className="h-8 bg-neutral-900 border-white/10 text-xs">
                <SelectValue placeholder="Preset" />
              </SelectTrigger>
              <SelectContent className="bg-neutral-950 border-white/10 text-white">
                <SelectItem value="3x2">3×2 (6/pg)</SelectItem>
                <SelectItem value="3x3">3×3 (9/pg)</SelectItem>
                <SelectItem value="4x3">4×3 (12/pg)</SelectItem>
                <SelectItem value="2x2">2×2 (4/pg)</SelectItem>
                <SelectItem value="1x1">1×1 (Solo)</SelectItem>
                <SelectItem value="4x4">4×4 (16/pg)</SelectItem>
                <SelectItem value="5x4">5×4 (20/pg)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Grid Layout Rows/Cols Selectors */}
          <div className="flex items-center gap-1.5 bg-neutral-900/90 border border-white/10 rounded-lg px-2 py-1">
            <LayoutGrid className="w-3.5 h-3.5 text-neutral-400" />
            <span className="text-[11px] text-neutral-400">Grid:</span>
            <div className="w-[60px]">
              <Select
                value={String(rows)}
                onValueChange={(val) => handleUpdateGrid(Number(val), cols)}
              >
                <SelectTrigger className={`h-6 px-1.5 py-0 bg-transparent border-0 text-xs ${isPocket ? "text-cyan-300" : "text-amber-300"}`}>
                  <SelectValue>{rows}R</SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-neutral-950 border-white/10 text-white max-h-56">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <SelectItem key={`r-${n}`} value={String(n)}>
                      {n} {n === 1 ? "row" : "rows"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <span className="text-neutral-500 text-xs">×</span>
            <div className="w-[60px]">
              <Select
                value={String(cols)}
                onValueChange={(val) => handleUpdateGrid(rows, Number(val))}
              >
                <SelectTrigger className={`h-6 px-1.5 py-0 bg-transparent border-0 text-xs ${isPocket ? "text-cyan-300" : "text-amber-300"}`}>
                  <SelectValue>{cols}C</SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-neutral-950 border-white/10 text-white max-h-56">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <SelectItem key={`c-${n}`} value={String(n)}>
                      {n} {n === 1 ? "col" : "cols"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Add Card Button */}
          <Button
            size="sm"
            onClick={() => openNewCardModal()}
            className={`h-8 text-xs font-semibold gap-1.5 px-3 rounded-lg ${
              isPocket
                ? "bg-cyan-400 hover:bg-cyan-300 text-black shadow-md shadow-cyan-500/20"
                : "bg-amber-400 hover:bg-amber-300 text-black shadow-md shadow-amber-500/20"
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Card
          </Button>

          {/* View Public Binder */}
          <a
            href="/about#collection-title"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-neutral-400 hover:text-white px-2 py-1 rounded transition-colors"
          >
            <span>Public binder</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </header>

      {/* 2. SUB-TOOLBAR: PAGINATION & QUICK INFO */}
      <div className="h-10 border-b border-white/5 bg-neutral-950/50 px-4 flex items-center justify-between text-xs text-neutral-400 shrink-0">
        <div className="flex items-center gap-2">
          <span>
            Showing <strong className="text-white">{matchingCardsCount}</strong> cards · Right-click any card to edit, move or delete
          </span>
        </div>

        {/* Page Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={validPage === 0}
            onClick={() => setCurrentPage(validPage - 1)}
            className="h-7 px-2 text-neutral-300 hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronLeft className="w-3.5 h-3.5 mr-1" />
            Prev Spread
          </Button>
          <span className="text-white">
            Page {validPage * 2 + 1}–{validPage * 2 + 2} of {totalPages * 2}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={validPage >= totalPages - 1}
            onClick={() => setCurrentPage(validPage + 1)}
            className="h-7 px-2 text-neutral-300 hover:bg-white/10 disabled:opacity-30"
          >
            Next Spread
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>

      {/* 3. CENTER BINDER VIEWPORT (100VH NO SCROLL FIT) */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-2 sm:p-3 relative overflow-hidden">
        <div
          className={`workbench-spread ${isPocket ? "pocket-theme" : ""}`}
          key={`admin-spread-${binderType}-${validPage}-${rows}-${cols}`}
          style={{
            ["--binder-cols" as string]: cols,
            ["--binder-rows" as string]: rows,
            ["--card-h" as string]: cardHeightCSS,
            ["--card-w" as string]: cardWidthCSS,
            ["--pocket-gap" as string]: pocketGapCSS,
          }}
        >
          {/* Two leaves: Left (side 0) and Right (side 1) */}
          {[0, 1].map((side) => (
            <div className="workbench-leaf" key={side}>
              <div className="workbench-pockets">
                {Array.from({ length: perSide }, (_, slot) => {
                  const relativeSlot = side * perSide + slot;
                  const globalSlot = validPage * perSpread + relativeSlot;
                  const rawCard = currentBinderCards.find((c) => c.slot === globalSlot);
                  const isMatch = rawCard ? isCardMatch(rawCard) : false;
                  const card = isMatch ? rawCard : undefined;
                  const isDragOver = dragOverSlot === relativeSlot;

                  return (
                    <div
                      key={slot}
                      className={`workbench-pocket ${isDragOver ? "drag-over" : ""}`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverSlot(relativeSlot);
                      }}
                      onDragLeave={() => {
                        if (dragOverSlot === relativeSlot) setDragOverSlot(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDropCard(relativeSlot);
                      }}
                    >
                      {card ? (
                        <ContextMenu>
                          <ContextMenuTrigger className="w-full h-full block">
                            <div
                              draggable={true}
                              onDragStart={(e) => {
                                e.dataTransfer.setData("text/plain", card.id);
                                setDraggedCardId(card.id);
                              }}
                              className="w-full h-full cursor-grab active:cursor-grabbing relative group flex items-center justify-center"
                            >
                              <HoloCard
                                key={`${card.id}-${card.image}-${card.foilStyle}-${card.foilArea}-${card.foilMaskImage}`}
                                card={card}
                                onClick={() => openEditorForCard(card)}
                                label={`Card: ${card.name}`}
                              />
                              <div className="binder-pocket-action-btn">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openEditorForCard(card);
                                  }}
                                  className="w-6 h-6 rounded-full bg-black/80 border border-white/20 text-neutral-300 hover:text-white flex items-center justify-center shadow-lg"
                                  title="Edit card"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </ContextMenuTrigger>
                          <ContextMenuContent className="w-52 bg-neutral-950/95 border-white/10 text-white backdrop-blur-xl">
                            <ContextMenuItem onClick={() => openEditorForCard(card)}>
                              <Pencil className="w-4 h-4 mr-2 text-amber-400" />
                              Edit Card Details
                            </ContextMenuItem>
                            <ContextMenuItem onClick={() => toggleCardStatus(card)}>
                              <ArrowRightLeft className="w-4 h-4 mr-2 text-sky-400" />
                              {card.status === "owned" ? "Move to Wishlist" : "Move to Collection"}
                            </ContextMenuItem>
                            <ContextMenuItem onClick={() => toggleCardBinderType(card)}>
                              <Smartphone className="w-4 h-4 mr-2 text-cyan-400" />
                              {(card.binderType ?? "physical") === "pocket" ? "Move to Physical Binder" : "Move to Pocket Binder"}
                            </ContextMenuItem>
                            <ContextMenuSeparator className="bg-white/10" />
                            <ContextMenuItem
                              disabled={globalSlot === 0}
                              onClick={() => handleMoveCardRelative(card.id, -1)}
                            >
                              <MoveLeft className="w-4 h-4 mr-2 text-neutral-400" />
                              Move Backward
                            </ContextMenuItem>
                            <ContextMenuItem
                              onClick={() => handleMoveCardRelative(card.id, 1)}
                            >
                              <MoveRight className="w-4 h-4 mr-2 text-neutral-400" />
                              Move Forward
                            </ContextMenuItem>
                            {totalPages > 1 && (
                              <ContextMenuSub>
                                <ContextMenuSubTrigger>
                                  <BookOpen className="w-4 h-4 mr-2 text-neutral-400" />
                                  Move to Spread
                                </ContextMenuSubTrigger>
                                <ContextMenuSubContent className="bg-neutral-950/98 border-white/15 text-white min-w-48 max-h-64 overflow-y-auto shadow-2xl">
                                  {Array.from({ length: totalPages }, (_, pIdx) => (
                                    <ContextMenuItem
                                      key={`page-dest-${pIdx}`}
                                      disabled={pIdx === validPage}
                                      onClick={() => handleMoveCardToPage(card.id, pIdx)}
                                    >
                                      Spread {pIdx + 1} (Pages {pIdx * 2 + 1}–{pIdx * 2 + 2})
                                    </ContextMenuItem>
                                  ))}
                                </ContextMenuSubContent>
                              </ContextMenuSub>
                            )}
                            <ContextMenuSeparator className="bg-white/10" />
                            <ContextMenuItem
                              variant="destructive"
                              onClick={() => deleteCard(card.id, card.name)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Remove from Binder
                            </ContextMenuItem>
                          </ContextMenuContent>
                        </ContextMenu>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openNewCardModal(globalSlot)}
                          className="binder-empty-clickable"
                          title={`Add card into slot ${globalSlot + 1}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {rows <= 5 && cols <= 5 && (
                            <span className="text-[9px] uppercase tracking-wider opacity-60">Empty</span>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <span className="binder-page-number">
                PAGE {String(validPage * 2 + side + 1).padStart(2, "0")}
              </span>
            </div>
          ))}
          <div className="workbench-rings" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </div>
      </div>

      {/* 4. SLIDE-OVER DRAWER / MODAL: CARD EDITOR & PREVIEW WORKBENCH */}
      <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto bg-neutral-950/98 border-white/15 text-white p-6 rounded-2xl shadow-2xl backdrop-blur-2xl">
          <DialogHeader className="pb-3 border-b border-white/10 flex flex-row items-center justify-between">
            <div>
              <DialogTitle className="text-base font-semibold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                {exists ? `Edit "${draft.name}"` : "Add Card to Binder"}
              </DialogTitle>
              <p className="text-xs text-neutral-400 mt-0.5">
                Configure card metadata, holographic finish, clipping regions, and optional mask.
              </p>
            </div>
            {lastLookupInfo && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                {lastLookupInfo}
              </span>
            )}
          </DialogHeader>

          {/* TWO COLUMN MODAL BODY: LEFT = 3D PREVIEW & FOIL CONTROLS; RIGHT = DETAILS & SEARCH */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* LEFT: 3D PREVIEW & FOIL BUTTONS */}
            <div className="space-y-4">
              <div className="flex justify-center items-center py-4 bg-black/50 rounded-xl border border-white/5 relative overflow-hidden min-h-[300px]">
                <HoloCard
                  key={`preview-${draft.id}-${draft.image}-${draft.foil}-${draft.foilStyle}-${draft.foilArea}-${draft.foilMaskImage}`}
                  card={draft}
                  isPreview={true}
                  label={draft.name || "Preview card"}
                />
              </div>

              {/* FOIL STYLE SELECTOR */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 block">
                  Foil finish
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {FOIL_STYLES.map((style) => {
                    const isSelected = activeFoilStyle === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => setFoilChoice(style.id)}
                        className={`flex flex-col text-left p-2 rounded-lg border transition-all text-xs ${
                          isSelected
                            ? "border-amber-400 bg-amber-400/15 text-white shadow-md shadow-amber-500/20"
                            : "border-white/10 bg-white/[0.03] text-neutral-300 hover:bg-white/[0.06] hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-medium">{style.label}</span>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                        </div>
                        <span className="text-[10px] text-neutral-400 mt-0.5 line-clamp-1">{style.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CLIPPING REGIONS */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 block">
                    Foil area
                  </label>
                  <span className="text-[11px] text-amber-300/80 capitalize">
                    {draft.foilMaskImage ? "custom mask" : (draft.foilArea ?? "art")}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {FOIL_AREAS.map((area) => {
                    const isSelected = (draft.foilArea ?? "art") === area.id;
                    return (
                      <button
                        key={area.id}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, foilArea: area.id }))}
                        className={`flex flex-col text-left p-2 rounded-lg border text-xs font-medium transition-all ${
                          isSelected
                            ? "border-amber-400 bg-amber-400/15 text-white shadow-md shadow-amber-500/20"
                            : "border-white/10 bg-white/[0.03] text-neutral-300 hover:bg-white/[0.06] hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-semibold text-[11px]">{area.label}</span>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                        </div>
                        <span className="text-[9px] text-neutral-400 font-normal mt-0.5 line-clamp-1">
                          {area.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT: SMART TCG LOOKUP & CARD FORM */}
            <div className="space-y-4">
              {/* SMART TCG CARD LOOKUP */}
              <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 uppercase tracking-wide">
                    Card lookup
                  </div>
                  {draft.pocketCardId && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[10px] text-cyan-300">
                      3D model: {draft.pocketExpansion} / {draft.pocketCardId}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="c1/042, Mega Greninja, or tcgpocket.centropkmn.com URL"
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        // Enter that confirms an IME (Japanese/Chinese/Korean) candidate must not submit
                        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                        handleLookup();
                      }
                    }}
                    className="h-8 bg-black/40 border-amber-500/30 text-xs text-white"
                  />
                  <Button
                    type="button"
                    size="sm"
                    disabled={isLookingUp}
                    onClick={() => handleLookup()}
                    className="h-8 bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold shrink-0"
                  >
                    {isLookingUp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Lookup"}
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s.code}
                      type="button"
                      onClick={() => {
                        setLookupQuery(s.code);
                        handleLookup(s.code);
                      }}
                      className="text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-neutral-300 hover:border-amber-400/50 hover:text-amber-300"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {/* VISUAL VARIANT PICKER FOR MULTI-MATCH POCKET SEARCHES */}
                {pocketMatches.length > 1 && (
                  <div className="mt-3 pt-2.5 border-t border-white/10">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-neutral-400 mb-1.5">
                      <span>Pick a variant ({pocketMatches.length})</span>
                      <button
                        type="button"
                        onClick={() => setPocketMatches([])}
                        className="text-neutral-500 hover:text-neutral-300"
                      >
                        Hide
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {pocketMatches.map((m) => {
                        const isActive = draft.pocketCardId === m.pocketCardId;
                        return (
                          <button
                            key={m.pocketCardId}
                            type="button"
                            onClick={() => applyPocketCardToDraft(m)}
                            className={`flex items-center gap-2 p-1.5 rounded-lg border text-left transition-all ${
                              isActive
                                ? "border-cyan-400 bg-cyan-500/15 text-white shadow-sm shadow-cyan-500/20"
                                : "border-white/10 bg-black/40 text-neutral-300 hover:border-white/25 hover:bg-white/5"
                            }`}
                          >
                            <img
                              src={m.image}
                              alt={m.name}
                              loading="lazy"
                              className="w-8 h-11 object-contain rounded shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-semibold truncate text-white">
                                {m.name}
                              </div>
                              <div className="text-[9px] text-cyan-300/90 truncate">
                                {m.pocketExpansion} #{m.number}
                              </div>
                              {m.raritySymbol && (
                                <div className="text-[10px] text-amber-300 truncate">
                                  {m.raritySymbol}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* CARD METADATA FORM */}
              <form onSubmit={submitCard} className="space-y-3">
                <label className="block text-xs">
                  Card Name
                  <Input
                    required
                    maxLength={120}
                    placeholder="e.g. Mega Delphox ex"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className={inputClass}
                  />
                </label>

                <div className="grid grid-cols-3 gap-3">
                  <label className="block text-xs">
                    Game
                    <Input
                      required
                      maxLength={80}
                      value={draft.game}
                      onChange={(e) => setDraft({ ...draft, game: e.target.value })}
                      className={inputClass}
                    />
                  </label>

                  <label className="block text-xs">
                    Binder
                    <div className="mt-1">
                      <Select
                        value={draft.binderType ?? "physical"}
                        onValueChange={(val) => {
                          const newBt = val as "physical" | "pocket";
                          setDraft({
                            ...draft,
                            binderType: newBt,
                            game: newBt === "pocket" && (!draft.game || draft.game === "Pokémon") ? "Pokémon TCG Pocket" : draft.game,
                          });
                        }}
                      >
                        <SelectTrigger className="h-9 bg-neutral-900 border-neutral-700 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-neutral-950 border-white/10 text-white">
                          <SelectItem value="physical">Physical</SelectItem>
                          <SelectItem value="pocket">TCG Pocket</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </label>

                  <label className="block text-xs">
                    Keep in
                    <div className="mt-1">
                      <Select
                        value={draft.status}
                        onValueChange={(val) => setDraft({ ...draft, status: val as any })}
                      >
                        <SelectTrigger className="h-9 bg-neutral-900 border-neutral-700 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-neutral-950 border-white/10 text-white">
                          <SelectItem value="owned">Collection</SelectItem>
                          <SelectItem value="wishlist">Wishlist</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </label>
                </div>

                <label className="block text-xs">
                  Card Art / Image URL
                  <Input
                    type="text"
                    required
                    maxLength={2048}
                    placeholder="Enter code like me05/8, pokemon.com URL, or image link…"
                    value={draft.image}
                    onChange={(e) => handleImageInputChange(e.target.value)}
                    className={inputClass}
                  />
                </label>

                <label className="block text-xs">
                  Foil Mask Image URL (Optional)
                  <Input
                    type="text"
                    maxLength={2048}
                    placeholder="e.g. https://.../mask.png (black/white or alpha cutout PNG)"
                    value={draft.foilMaskImage ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((d) => ({
                        ...d,
                        foilMaskImage: val,
                        foilArea: val.trim() ? "mask" : (d.foilArea === "mask" ? "art" : d.foilArea),
                      }));
                    }}
                    className={inputClass}
                  />
                  <span className="block text-[10px] text-neutral-400 mt-1">
                    Optional black & white or alpha PNG mask. Foil only shines where the mask is visible.
                  </span>
                </label>

                <div className="pt-2 flex items-center justify-between gap-3">
                  {exists && (
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={busy}
                      onClick={() => deleteCard(draft.id, draft.name)}
                      className="h-10 text-xs px-3"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                      Delete Card
                    </Button>
                  )}
                  <Button
                    type="submit"
                    disabled={busy}
                    className="flex-1 h-10 bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold rounded-xl"
                  >
                    {busy ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    {exists ? "Save Changes" : "Add to Binder"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
