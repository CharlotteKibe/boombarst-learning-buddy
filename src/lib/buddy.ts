import bobo from "@/assets/buddies/bobo.png.asset.json";
import juma from "@/assets/buddies/juma.png.asset.json";
import kito from "@/assets/buddies/kito.png.asset.json";
import nia from "@/assets/buddies/nia.png.asset.json";
import zuri from "@/assets/buddies/zuri.png.asset.json";

/* ---------- Voices: each character has its own ---------- */

export type VoiceId = "warm-girl" | "calm-boy" | "playful-girl" | "cheerful-boy" | "warm-boy";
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
  { id: "warm-boy", kind: "boy", label: "Warm", pitch: 1.0, rate: 0.92 },
];

export const voiceLabel = (id: VoiceId) => VOICES.find((v) => v.id === id)?.label ?? "";

/* ---------- Characters ---------- */

export type CharacterId = "zuri" | "juma" | "nia" | "kito" | "bobo";

/** Anchor points as % of the character image (width 250 : height 660). */
export interface Character {
  id: CharacterId;
  name: string;
  image: string;
  voice: VoiceId;
  /** face centre x, eye line y, face width, top of hair, neckline y */
  face: { x: number; eyes: number; w: number; top: number; chest: number };
  /** Already waving in the drawing. */
  waves?: boolean;
}

export const CHARACTERS: Character[] = [
  { id: "zuri", name: "Zuri", image: zuri.url, voice: "warm-girl", face: { x: 47, eyes: 23.2, w: 32, top: 10.6, chest: 37 } },
  { id: "juma", name: "Juma", image: juma.url, voice: "calm-boy", face: { x: 49, eyes: 20.5, w: 36, top: 5.3, chest: 32.6 } },
  { id: "nia", name: "Nia", image: nia.url, voice: "playful-girl", face: { x: 48, eyes: 27, w: 32, top: 12.9, chest: 39.4 }, waves: true },
  { id: "kito", name: "Kito", image: kito.url, voice: "cheerful-boy", face: { x: 49.2, eyes: 23.9, w: 38, top: 10.6, chest: 37 } },
  { id: "bobo", name: "Bobo", image: bobo.url, voice: "warm-boy", face: { x: 48.8, eyes: 20, w: 34, top: 3, chest: 30.3 } },
];

export const characterById = (id: CharacterId) =>
  CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0]!;

/* ---------- Styling (Face, Hair, Clothes, Extras) ---------- */

export type FaceItem = "none" | "cheeks" | "shades" | "star" | "butterfly";
export type HairItem = "none" | "bow" | "flower" | "cap" | "crown";
export type ClothesItem = "none" | "scarf" | "medal" | "cape" | "backpack";
export type ExtraItem = "none" | "balloon" | "puppy" | "kite" | "ball" | "sparkles";

export interface BuddyStyle {
  face: FaceItem;
  hair: HairItem;
  clothes: ClothesItem;
  extra: ExtraItem;
}

export const NO_STYLE: BuddyStyle = { face: "none", hair: "none", clothes: "none", extra: "none" };

export interface StyleOption<T> {
  id: T;
  label: string;
  emoji: string;
}

export const FACE_ITEMS: StyleOption<FaceItem>[] = [
  { id: "none", label: "None", emoji: "🙂" },
  { id: "cheeks", label: "Rosy cheeks", emoji: "😊" },
  { id: "shades", label: "Sunglasses", emoji: "🕶️" },
  { id: "star", label: "Star sticker", emoji: "⭐" },
  { id: "butterfly", label: "Face paint", emoji: "🦋" },
];
export const HAIR_ITEMS: StyleOption<HairItem>[] = [
  { id: "none", label: "None", emoji: "💇" },
  { id: "bow", label: "Bow", emoji: "🎀" },
  { id: "flower", label: "Flower", emoji: "🌸" },
  { id: "cap", label: "Cap", emoji: "🧢" },
  { id: "crown", label: "Crown", emoji: "👑" },
];
export const CLOTHES_ITEMS: StyleOption<ClothesItem>[] = [
  { id: "none", label: "None", emoji: "👕" },
  { id: "scarf", label: "Scarf", emoji: "🧣" },
  { id: "medal", label: "Medal", emoji: "🏅" },
  { id: "cape", label: "Hero cape", emoji: "🦸" },
  { id: "backpack", label: "Backpack", emoji: "🎒" },
];
export const EXTRA_ITEMS: StyleOption<ExtraItem>[] = [
  { id: "none", label: "None", emoji: "✖️" },
  { id: "balloon", label: "Balloon", emoji: "🎈" },
  { id: "puppy", label: "Puppy", emoji: "🐶" },
  { id: "kite", label: "Kite", emoji: "🪁" },
  { id: "ball", label: "Ball", emoji: "⚽" },
  { id: "sparkles", label: "Sparkles", emoji: "✨" },
];

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)] as T;
}

export function randomStyle(): BuddyStyle {
  return {
    face: pick(FACE_ITEMS).id,
    hair: pick(HAIR_ITEMS).id,
    clothes: pick(CLOTHES_ITEMS).id,
    extra: pick(EXTRA_ITEMS).id,
  };
}

export const randomCharacter = (): CharacterId => pick(CHARACTERS).id;
