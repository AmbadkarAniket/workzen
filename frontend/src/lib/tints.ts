/** Pastel color families used for cards, icon tiles and number badges. Full class names so Tailwind can see them. */
export type Tint = "peach" | "sun" | "mint" | "lilac" | "sky" | "rose";

export const tintSurface: Record<Tint, string> = {
  peach: "bg-tint-peach",
  sun: "bg-tint-sun",
  mint: "bg-tint-mint",
  lilac: "bg-tint-lilac",
  sky: "bg-tint-sky",
  rose: "bg-tint-rose",
};

export const tintBorder: Record<Tint, string> = {
  peach: "border-hue-peach/30",
  sun: "border-hue-sun/30",
  mint: "border-hue-mint/30",
  lilac: "border-hue-lilac/30",
  sky: "border-hue-sky/30",
  rose: "border-hue-rose/30",
};

export const tintIcon: Record<Tint, string> = {
  peach: "text-hue-peach",
  sun: "text-hue-sun",
  mint: "text-hue-mint",
  lilac: "text-hue-lilac",
  sky: "text-hue-sky",
  rose: "text-hue-rose",
};
