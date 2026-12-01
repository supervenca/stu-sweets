import type { LocalizedName } from "./translations.types";

// `id` is assigned by the server; new options are sent without it. Existing
// options must be sent back with their id — orders reference options by it.
export type CakeFlavorOption = LocalizedName & { id?: string };

// `hex` (#RRGGBB) is the swatch color shown on the storefront.
export type CakeColorOption = CakeFlavorOption & { hex: string };

export interface CakeConfigPayload {
  flavor: CakeFlavorOption[];
  color: CakeColorOption[];
  messageColor: CakeColorOption[];

  smallMultiplier?: number;
  mediumMultiplier?: number;
  largeMultiplier?: number;
}

export interface CakeConfig extends CakeConfigPayload {
  id: number;
  productId: number;
}
