/* ---------- Voices: each character has its own ---------- */

export type VoiceId = "warm-girl" | "calm-boy" | "playful-girl" | "cheerful-boy";
export type VoiceKind = "boy" | "girl";
export interface VoiceOption {
  id: VoiceId;
  kind: VoiceKind;
  /** Voice style shown on the badge. */
  label: string;
  pitch: number;
  rate: number;
}

export const VOICES: VoiceOption[] = [
  { id: "warm-girl", kind: "girl", label: "Warm", pitch: 1.15, rate: 0.92 },
  { id: "calm-boy", kind: "boy", label: "Calm", pitch: 0.95, rate: 0.84 },
  { id: "playful-girl", kind: "girl", label: "Playful", pitch: 1.4, rate: 1.05 },
  { id: "cheerful-boy", kind: "boy", label: "Cheerful", pitch: 1.2, rate: 1.02 },
];

export const voiceLabel = (id: VoiceId) => VOICES.find((v) => v.id === id)?.label ?? "";

/* ---------- Look: every part is a swappable drawn layer ---------- */

export type SkinId = "skin-1" | "skin-2" | "skin-3" | "skin-4" | "skin-5";
export type Expression = "smile" | "grin" | "wink" | "calm";
export type HairStyle = "braids" | "afro" | "crop" | "bob" | "puffs";
export type HairColor = "hair-black" | "hair-brown" | "hair-ginger" | "hair-golden";
export type Outfit = "tee" | "hoodie" | "overalls" | "cardigan";
export type OutfitColor = "sky-shade" | "coral" | "leaf" | "sunny" | "berry";
export type Glasses = "none" | "round" | "bold";
export type Headwear = "none" | "headphones" | "cap" | "clips";

export interface BuddyStyle {
  skin: SkinId;
  expression: Expression;
  cheeks: boolean;
  hair: HairStyle;
  hairColor: HairColor;
  outfit: Outfit;
  outfitColor: OutfitColor;
  glasses: Glasses;
  headwear: Headwear;
}

export interface Option<T> {
  id: T;
  label: string;
  emoji?: string;
}

export const SKINS: Option<SkinId>[] = [
  { id: "skin-1", label: "Fair" },
  { id: "skin-2", label: "Light" },
  { id: "skin-3", label: "Medium" },
  { id: "skin-4", label: "Brown" },
  { id: "skin-5", label: "Deep" },
];
export const EXPRESSIONS: Option<Expression>[] = [
  { id: "smile", label: "Smile", emoji: "🙂" },
  { id: "grin", label: "Big grin", emoji: "😁" },
  { id: "wink", label: "Wink", emoji: "😉" },
  { id: "calm", label: "Calm", emoji: "😌" },
];
export const HAIR_STYLES: Option<HairStyle>[] = [
  { id: "braids", label: "Braids", emoji: "👧🏾" },
  { id: "afro", label: "Afro", emoji: "🧑🏾‍🦱" },
  { id: "crop", label: "Short crop", emoji: "👦🏽" },
  { id: "bob", label: "Bob", emoji: "👩🏻" },
  { id: "puffs", label: "Puffs", emoji: "🎀" },
];
export const HAIR_COLORS: Option<HairColor>[] = [
  { id: "hair-black", label: "Black" },
  { id: "hair-brown", label: "Brown" },
  { id: "hair-ginger", label: "Ginger" },
  { id: "hair-golden", label: "Golden" },
];
export const OUTFITS: Option<Outfit>[] = [
  { id: "tee", label: "T-shirt", emoji: "👕" },
  { id: "hoodie", label: "Hoodie", emoji: "🧥" },
  { id: "overalls", label: "Overalls", emoji: "👖" },
  { id: "cardigan", label: "Cardigan", emoji: "🧶" },
];
export const OUTFIT_COLORS: Option<OutfitColor>[] = [
  { id: "sky-shade", label: "Blue" },
  { id: "coral", label: "Orange" },
  { id: "leaf", label: "Green" },
  { id: "sunny", label: "Yellow" },
  { id: "berry", label: "Pink" },
];
export const GLASSES: Option<Glasses>[] = [
  { id: "none", label: "No glasses", emoji: "🚫" },
  { id: "round", label: "Round glasses", emoji: "👓" },
  { id: "bold", label: "Bold frames", emoji: "🤓" },
];
export const HEADWEAR: Option<Headwear>[] = [
  { id: "none", label: "Nothing", emoji: "🚫" },
  { id: "headphones", label: "Headphones", emoji: "🎧" },
  { id: "cap", label: "Cap", emoji: "🧢" },
  { id: "clips", label: "Star clips", emoji: "⭐" },
];

/* ---------- Characters: starting looks kids can freely restyle ---------- */

export type CharacterId = "zuri" | "juma" | "nia" | "bobo";

export interface Character {
  id: CharacterId;
  name: string;
  voice: VoiceId;
  look: BuddyStyle;
}

export const CHARACTERS: Character[] = [
  {
    id: "zuri",
    name: "Zuri",
    voice: "warm-girl",
    look: { skin: "skin-4", expression: "smile", cheeks: true, hair: "braids", hairColor: "hair-black", outfit: "cardigan", outfitColor: "berry", glasses: "none", headwear: "clips" },
  },
  {
    id: "juma",
    name: "Juma",
    voice: "calm-boy",
    look: { skin: "skin-3", expression: "calm", cheeks: false, hair: "crop", hairColor: "hair-black", outfit: "hoodie", outfitColor: "leaf", glasses: "round", headwear: "none" },
  },
  {
    id: "nia",
    name: "Nia",
    voice: "playful-girl",
    look: { skin: "skin-2", expression: "grin", cheeks: true, hair: "bob", hairColor: "hair-brown", outfit: "tee", outfitColor: "coral", glasses: "none", headwear: "none" },
  },
  {
    id: "bobo",
    name: "Bobo",
    voice: "cheerful-boy",
    look: { skin: "skin-5", expression: "wink", cheeks: false, hair: "afro", hairColor: "hair-black", outfit: "overalls", outfitColor: "sky-shade", glasses: "none", headwear: "headphones" },
  },
];

export const characterById = (id: CharacterId) =>
  CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0]!;

export const NO_STYLE: BuddyStyle = CHARACTERS[0]!.look;

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)] as T;
}

export function randomStyle(): BuddyStyle {
  return {
    skin: pick(SKINS).id,
    expression: pick(EXPRESSIONS).id,
    cheeks: Math.random() < 0.5,
    hair: pick(HAIR_STYLES).id,
    hairColor: pick(HAIR_COLORS).id,
    outfit: pick(OUTFITS).id,
    outfitColor: pick(OUTFIT_COLORS).id,
    glasses: pick(GLASSES).id,
    headwear: pick(HEADWEAR).id,
  };
}

export const randomCharacter = (): CharacterId => pick(CHARACTERS).id;
