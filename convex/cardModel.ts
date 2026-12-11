import { v } from "convex/values";

export const cardValidator = v.object({
  id: v.string(),
  name: v.string(),
  game: v.string(),
  image: v.string(),
  status: v.union(v.literal("owned"), v.literal("wishlist")),
  foil: v.boolean(),
  foilStyle: v.optional(
    v.union(
      v.literal("cosmos"),
      v.literal("vintage"),
      v.literal("radiant"),
      v.literal("rainbow"),
      v.literal("ultra"),
      v.literal("none")
    )
  ),
  foilArea: v.optional(
    v.union(
      v.literal("art"),
      v.literal("stage"),
      v.literal("reverse"),
      v.literal("full"),
      v.literal("mask")
    )
  ),
  foilMaskImage: v.optional(v.string()),
  slot: v.optional(v.number()),
  binderType: v.optional(v.union(v.literal("physical"), v.literal("pocket"))),
  pocketCardId: v.optional(v.string()),
  pocketExpansion: v.optional(v.string()),
  pocketLang: v.optional(v.string()),
});

export type CollectionCard = {
  id: string;
  name: string;
  game: string;
  image: string;
  status: "owned" | "wishlist";
  foil: boolean;
  foilStyle?: "cosmos" | "vintage" | "radiant" | "rainbow" | "ultra" | "none";
  foilArea?: "art" | "stage" | "reverse" | "full" | "mask";
  foilMaskImage?: string;
  slot?: number;
  binderType?: "physical" | "pocket";
  pocketCardId?: string;
  pocketExpansion?: string;
  pocketLang?: string;
};

export const sampleCards: CollectionCard[] = [
  ...[
    ["Charizard", "base1/4"],
    ["Blastoise", "base1/2"],
    ["Venusaur", "base1/15"],
    ["Alakazam", "base1/1"],
    ["Gyarados", "base1/6"],
    ["Mewtwo", "base1/10"],
    ["Ninetales", "base1/12"],
    ["Raichu", "base1/14"],
    ["Zapdos", "base1/16"],
    ["Dragonite", "base3/4"],
    ["Gengar", "base3/5"],
    ["Lapras", "base3/10"],
    ["Eevee", "base2/51"],
    ["Snorlax", "base2/11"],
    ["Jolteon", "base2/4"],
  ].map(([name, image], i) => ({
    id: `sample-${i}`,
    name,
    game: "Pokémon",
    image: `https://images.pokemontcg.io/${image}_hires.png`,
    status: (i > 11 ? "wishlist" : "owned") as "owned" | "wishlist",
    foil: i !== 12,
    binderType: "physical" as const,
  })),
  {
    id: "pocket-sample-c1-042",
    name: "Mega Greninja ex",
    game: "Pokémon TCG Pocket",
    image:
      "https://ptcgp-assets.centropkmn.com/cards/C1_Dual_Fusion/en_US/C1_042_Mega_Greninja_ex.png",
    status: "owned",
    foil: true,
    foilStyle: "ultra",
    foilArea: "full",
    binderType: "pocket",
    pocketCardId: "PK_10_022190_00",
    pocketExpansion: "C1",
    pocketLang: "en_US",
    slot: 0,
  },
  {
    id: "pocket-sample-c1-173",
    name: "Mega Greninja ex",
    game: "Pokémon TCG Pocket",
    image:
      "https://ptcgp-assets.centropkmn.com/cards/C1_Dual_Fusion/en_US/C1_173_Mega_Greninja_ex.png",
    status: "owned",
    foil: true,
    foilStyle: "ultra",
    foilArea: "full",
    binderType: "pocket",
    pocketCardId: "PK_20_022190_01",
    pocketExpansion: "C1",
    pocketLang: "en_US",
    slot: 1,
  },
  {
    id: "pocket-sample-b1-275",
    name: "Greninja ex",
    game: "Pokémon TCG Pocket",
    image:
      "https://ptcgp-assets.centropkmn.com/cards/B1_Mega_Rising/en_US/B1_275_Greninja_ex.png",
    status: "owned",
    foil: true,
    foilStyle: "ultra",
    foilArea: "full",
    binderType: "pocket",
    pocketCardId: "PK_20_011550_01",
    pocketExpansion: "B1",
    pocketLang: "en_US",
    slot: 2,
  },
  {
    id: "pocket-sample-a3a-093",
    name: "Greninja",
    game: "Pokémon TCG Pocket",
    image:
      "https://ptcgp-assets.centropkmn.com/cards/A3a_Extradimensional_Crisis/en_US/A3a_093_Greninja.png",
    status: "owned",
    foil: true,
    foilStyle: "radiant",
    foilArea: "full",
    binderType: "pocket",
    pocketCardId: "PK_20_000890_00",
    pocketExpansion: "A3a",
    pocketLang: "en_US",
    slot: 3,
  },
];
