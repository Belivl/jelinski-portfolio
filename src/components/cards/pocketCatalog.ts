import type { CollectionCard } from "../../../convex/cardModel";

export interface PocketCatalogEntry {
  id: string; // e.g. "PK_10_022190_00"
  n: number; // e.g. 42
  name: string; // e.g. "Mega Greninja ex"
  img: string; // e.g. "/cards/C1_Dual_Fusion/en_US/C1_042_Mega_Greninja_ex.png"
  exp: string; // e.g. "C1"
  rc: string; // e.g. "RR", "SAR_SR", "UR"
  rs: string; // e.g. "◇◇◇◇", "★★"
}

export interface PocketCatalogData {
  baseUrl: string;
  expansions: Array<{ code: string; name: string }>;
  cards: PocketCatalogEntry[];
}

export interface PocketCardResolved {
  pocketCardId: string;
  pocketExpansion: string;
  pocketLang: string;
  name: string;
  image: string;
  number: number;
  setName: string;
  rarityCode: string;
  raritySymbol: string;
  foilStyle: NonNullable<CollectionCard["foilStyle"]>;
  foilArea: NonNullable<CollectionCard["foilArea"]>;
  isFoil: boolean;
}

let catalogPromise: Promise<PocketCatalogData | null> | null = null;
let cachedCatalog: PocketCatalogData | null = null;

export function loadPocketCatalog(): Promise<PocketCatalogData | null> {
  if (cachedCatalog) return Promise.resolve(cachedCatalog);
  if (!catalogPromise) {
    catalogPromise = fetch("/data/pocket-catalog.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PocketCatalogData | null) => {
        if (data) cachedCatalog = data;
        return data;
      })
      .catch(() => null);
  }
  return catalogPromise;
}

export function getCachedPocketCatalog(): PocketCatalogData | null {
  return cachedCatalog;
}

function mapPocketRarityToFoil(rarityCode: string): {
  isFoil: boolean;
  foilStyle: NonNullable<CollectionCard["foilStyle"]>;
  foilArea: NonNullable<CollectionCard["foilArea"]>;
} {
  const rc = (rarityCode || "").toUpperCase();
  if (rc === "UR" || rc.includes("CROWN")) {
    return { isFoil: true, foilStyle: "rainbow", foilArea: "full" };
  }
  if (rc.includes("SSR") || rc.includes("S")) {
    return { isFoil: true, foilStyle: "radiant", foilArea: "full" };
  }
  if (rc.includes("SAR") || rc.includes("SR") || rc.includes("IM") || rc === "RR") {
    return { isFoil: true, foilStyle: "ultra", foilArea: "full" };
  }
  if (rc === "AR") {
    return { isFoil: true, foilStyle: "cosmos", foilArea: "full" };
  }
  if (rc === "R") {
    return { isFoil: true, foilStyle: "cosmos", foilArea: "art" };
  }
  return { isFoil: false, foilStyle: "none", foilArea: "art" };
}

function toResolvedCard(
  entry: PocketCatalogEntry,
  catalog: PocketCatalogData,
  lang = "en_US"
): PocketCardResolved {
  const expMeta = catalog.expansions.find(
    (e) => e.code.toLowerCase() === entry.exp.toLowerCase()
  );
  const foil = mapPocketRarityToFoil(entry.rc);
  let imagePath = entry.img;
  if (lang !== "en_US" && imagePath.includes("/en_US/")) {
    imagePath = imagePath.replace("/en_US/", `/${lang}/`);
  }
  return {
    pocketCardId: entry.id,
    pocketExpansion: entry.exp,
    pocketLang: lang,
    name: entry.name,
    image: `${catalog.baseUrl}${imagePath}`,
    number: entry.n,
    setName: expMeta ? `${expMeta.name} (${entry.exp})` : entry.exp,
    rarityCode: entry.rc,
    raritySymbol: entry.rs,
    ...foil,
  };
}

/**
 * Parses URLs from https://tcgpocket.centropkmn.com/en_US/c1/042-mega-greninja-ex
 * or https://ptcgp-assets.centropkmn.com/3d_cards/viewer.html?card=PK_...&exp=C1&lang=en_US
 * or shorthand codes like c1/042, a1/286, promo-a/19
 */
export function parseCentroPkmnInput(raw: string): {
  type: "url" | "viewer" | "code" | "image" | "text";
  exp?: string;
  num?: number;
  lang?: string;
  cardId?: string;
  imagePath?: string;
  query: string;
} {
  const clean = raw.trim();
  if (!clean) return { type: "text", query: "" };

  // 1. tcgpocket.centropkmn.com/{lang}/{exp}/{num}-{slug}
  const centroMatch = clean.match(
    /tcgpocket\.centropkmn\.com\/(?:([a-z]{2}_[A-Z]{2})\/)?([a-zA-Z0-9_-]+)\/0*(\d+)(?:-[a-zA-Z0-9_-]+)?/i
  );
  if (centroMatch) {
    return {
      type: "url",
      lang: centroMatch[1] || "en_US",
      exp: centroMatch[2].toUpperCase(),
      num: parseInt(centroMatch[3], 10),
      query: clean,
    };
  }

  // 2. viewer.html?card=PK_...&exp=C1&lang=en_US
  if (clean.includes("3d_cards/viewer.html")) {
    try {
      const u = new URL(clean);
      const cardId = u.searchParams.get("card") || undefined;
      const exp = u.searchParams.get("exp") || undefined;
      const lang = u.searchParams.get("lang") || "en_US";
      if (cardId) {
        return { type: "viewer", cardId, exp, lang, query: clean };
      }
    } catch {
      // ignore
    }
  }

  // 3. Direct ptcgp-assets.centropkmn.com/cards/.../*.png image URL
  const assetMatch = clean.match(
    /ptcgp-assets\.centropkmn\.com(\/cards\/[^?#\s]+\.png)/i
  );
  if (assetMatch) {
    const imgPath = assetMatch[1];
    const langMatch = imgPath.match(/\/([a-z]{2}_[A-Z]{2})\//);
    return {
      type: "image",
      imagePath: imgPath,
      lang: langMatch ? langMatch[1] : "en_US",
      query: clean,
    };
  }

  // 4. Shorthand set/number: c1/042, c1-42, a1/4, b1a/12, promo-a/19
  const codeMatch = clean.match(/^([a-zA-Z0-9_-]+)\s*[/#-]\s*0*(\d+)$/);
  if (codeMatch) {
    return {
      type: "code",
      exp: codeMatch[1].toUpperCase(),
      num: parseInt(codeMatch[2], 10),
      lang: "en_US",
      query: clean,
    };
  }

  return { type: "text", query: clean };
}

export async function searchPocketCards(
  rawQuery: string,
  limit = 24
): Promise<PocketCardResolved[]> {
  const catalog = await loadPocketCatalog();
  if (!catalog) return [];

  const parsed = parseCentroPkmnInput(rawQuery);
  if (!parsed.query) return [];

  if (parsed.type === "viewer" && parsed.cardId) {
    const found = catalog.cards.find(
      (c) =>
        c.id === parsed.cardId &&
        (!parsed.exp || c.exp.toLowerCase() === parsed.exp.toLowerCase())
    );
    if (found) return [toResolvedCard(found, catalog, parsed.lang)];
  }

  if (parsed.type === "image" && parsed.imagePath) {
    const normalizedEn = parsed.imagePath.replace(
      /\/[a-z]{2}_[A-Z]{2}\//,
      "/en_US/"
    );
    const found = catalog.cards.find(
      (c) => c.img.toLowerCase() === normalizedEn.toLowerCase()
    );
    if (found) return [toResolvedCard(found, catalog, parsed.lang)];
  }

  if ((parsed.type === "url" || parsed.type === "code") && parsed.exp && parsed.num) {
    const expLower = parsed.exp.toLowerCase();
    const matches = catalog.cards.filter(
      (c) => c.exp.toLowerCase() === expLower && c.n === parsed.num
    );
    if (matches.length > 0) {
      return matches.map((m) => toResolvedCard(m, catalog, parsed.lang));
    }
  }

  // Freeform text search by card name, expansion, or number
  const qLower = parsed.query.toLowerCase();
  const tokens = qLower.split(/\s+/).filter(Boolean);

  const scored: Array<{ entry: PocketCatalogEntry; score: number }> = [];
  for (const entry of catalog.cards) {
    const nameLower = entry.name.toLowerCase();
    const expLower = entry.exp.toLowerCase();
    const numStr = String(entry.n);
    const paddedNum = numStr.padStart(3, "0");
    const hay = `${nameLower} ${expLower} ${numStr} ${paddedNum} ${entry.rs.toLowerCase()}`;

    if (!tokens.every((t) => hay.includes(t))) continue;

    let score = 0;
    if (nameLower === qLower) score += 100;
    else if (nameLower.startsWith(qLower)) score += 60;
    else if (nameLower.includes(qLower)) score += 35;

    // Prefer higher rarity / ex / full art variants near the top
    if (entry.rs.includes("♛") || entry.rs.includes("★") || entry.rs.includes("✦")) {
      score += 15;
    } else if (entry.rs.length >= 4) {
      score += 10;
    }

    scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score || b.entry.n - a.entry.n);
  return scored.slice(0, limit).map((s) => toResolvedCard(s.entry, catalog));
}

/**
 * Resolves 3D viewer parameters { cardId, exp, lang } for any CollectionCard
 * if it is a Pokémon TCG Pocket card (either via saved fields or matched from catalog).
 */
export function resolvePocket3DForCard(
  card: CollectionCard,
  catalog: PocketCatalogData | null
): { cardId: string; exp: string; lang: string } | null {
  if (card.pocketCardId && card.pocketExpansion) {
    return {
      cardId: card.pocketCardId,
      exp: card.pocketExpansion,
      lang: card.pocketLang || "en_US",
    };
  }

  // Check optional #pocket3d=CARD_ID:EXP:LANG hash embedded on image URL
  if (card.image && card.image.includes("#pocket3d=")) {
    const hashMatch = card.image.match(
      /#pocket3d=([A-Za-z0-9_]+):([A-Za-z0-9_-]+)(?::([a-z]{2}_[A-Z]{2}))?/
    );
    if (hashMatch) {
      return {
        cardId: hashMatch[1],
        exp: hashMatch[2],
        lang: hashMatch[3] || "en_US",
      };
    }
  }

  if (!catalog) return null;

  // Match by ptcgp-assets.centropkmn.com image URL
  if (card.image && card.image.includes("ptcgp-assets.centropkmn.com")) {
    const parsed = parseCentroPkmnInput(card.image);
    if (parsed.type === "image" && parsed.imagePath) {
      const normalizedEn = parsed.imagePath.replace(
        /\/[a-z]{2}_[A-Z]{2}\//,
        "/en_US/"
      );
      const found = catalog.cards.find(
        (c) => c.img.toLowerCase() === normalizedEn.toLowerCase()
      );
      if (found) {
        return {
          cardId: found.id,
          exp: found.exp,
          lang: parsed.lang || "en_US",
        };
      }
    }
  }

  // Fallback for Pocket binder cards matched by name
  if (card.binderType === "pocket" && card.name) {
    const nameLower = card.name.trim().toLowerCase();
    const matches = catalog.cards.filter(
      (c) => c.name.toLowerCase() === nameLower
    );
    if (matches.length > 0) {
      // Pick highest-rarity match if multiple share the same name
      const best = matches[matches.length - 1];
      return {
        cardId: best.id,
        exp: best.exp,
        lang: card.pocketLang || "en_US",
      };
    }
  }

  return null;
}
