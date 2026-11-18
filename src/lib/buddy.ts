export type HairStyle = "short" | "curly" | "puffs" | "long" | "braids";
export type HairColor = "black" | "brown" | "ginger" | "golden";
export type Outfit = "tee" | "hoodie" | "dress" | "jersey";
export type OutfitColor = "coral" | "sky" | "leaf" | "sunny" | "berry";
export type Extra = "none" | "cap" | "crown" | "glasses" | "bow" | "headphones";
export type VoiceId = "warm" | "cheerful" | "calm";

export interface BuddyLook {
  skin: 1 | 2 | 3 | 4 | 5;
  hairStyle: HairStyle;
  hairColor: HairColor;
  outfit: Outfit;
  outfitColor: OutfitColor;
  extra: Extra;
}

export const DEFAULT_LOOK: BuddyLook = {
  skin: 4,
  hairStyle: "puffs",
  hairColor: "black",
  outfit: "jersey",
  outfitColor: "coral",
  extra: "none",
};

export const SKINS: BuddyLook["skin"][] = [1, 2, 3, 4, 5];
export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: "short", label: "Short" },
  { id: "curly", label: "Curly" },
  { id: "puffs", label: "Puffs" },
  { id: "long", label: "Long" },
  { id: "braids", label: "Braids" },
];
export const HAIR_COLORS: { id: HairColor; label: string }[] = [
  { id: "black", label: "Black" },
  { id: "brown", label: "Brown" },
  { id: "ginger", label: "Ginger" },
  { id: "golden", label: "Golden" },
];
export const OUTFITS: { id: Outfit; label: string }[] = [
  { id: "tee", label: "T-shirt" },
  { id: "hoodie", label: "Hoodie" },
  { id: "dress", label: "Dress" },
  { id: "jersey", label: "Jersey" },
];
export const OUTFIT_COLORS: { id: OutfitColor; label: string }[] = [
  { id: "coral", label: "Coral" },
  { id: "sky", label: "Sky" },
  { id: "leaf", label: "Leaf" },
  { id: "sunny", label: "Sunny" },
  { id: "berry", label: "Berry" },
];
export const EXTRAS: { id: Extra; label: string }[] = [
  { id: "none", label: "None" },
  { id: "cap", label: "Cap" },
  { id: "crown", label: "Crown" },
  { id: "glasses", label: "Glasses" },
  { id: "bow", label: "Bow" },
  { id: "headphones", label: "Headphones" },
];

export const VOICES: { id: VoiceId; label: string; hint: string; pitch: number; rate: number }[] = [
  { id: "warm", label: "Warm", hint: "Like a cozy hug", pitch: 1.05, rate: 0.92 },
  { id: "cheerful", label: "Cheerful", hint: "Bouncy and bright", pitch: 1.45, rate: 1.05 },
  { id: "calm", label: "Calm", hint: "Soft and slow", pitch: 0.9, rate: 0.8 },
];

export const BUDDY_NAMES = ["Zuri", "Juma", "Nia", "Bobo", "Kito"];

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)] as T;
}

export function randomLook(): BuddyLook {
  return {
    skin: pick(SKINS),
    hairStyle: pick(HAIR_STYLES).id,
    hairColor: pick(HAIR_COLORS).id,
    outfit: pick(OUTFITS).id,
    outfitColor: pick(OUTFIT_COLORS).id,
    extra: pick(EXTRAS).id,
  };
}
