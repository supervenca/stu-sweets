import type { LocalizedName } from "./translations.types";
import type { CakeSizePriceField } from "../shared/utils/cakeSize";

// `id` is assigned by the server; new options are sent without it. Existing
// options must be sent back with their id — orders reference options by it.
export type CakeFlavorOption = LocalizedName & { id?: string };

// `hex` (#RRGGBB) is the swatch color shown on the storefront.
export type CakeColorOption = CakeFlavorOption & { hex: string };

export interface CakeConfigPayload {
  flavor: CakeFlavorOption[];
  color: CakeColorOption[];
  messageColor: CakeColorOption[];

  // Price of the whole cake per size, EUR; null = not offered in this size
  smallPrice?: number | null;
  mediumPrice?: number | null;
  largePrice?: number | null;
  xlPrice?: number | null;
}

// As returned by the API: Decimal prices come as strings.
export interface CakeConfig extends Omit<CakeConfigPayload, CakeSizePriceField> {
  id: number;
  productId: number;
  smallPrice: string | null;
  mediumPrice: string | null;
  largePrice: string | null;
  xlPrice: string | null;
}
