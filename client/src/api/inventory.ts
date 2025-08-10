// client/src/api/inventory.ts
import { api } from "./auth";

/** Shape returned by the server for inventory rows (includes product). */
export type InventoryRow = {
  locationId: number;
  productId: number;
  quantity: number;
  updatedAt?: string;
  createdAt?: string;
  product: {
    id: number;
    name: string;
    sku?: string;
  };
};

/** GET /api/inventory?locationId=... */
export async function getInventory(locationId: number): Promise<InventoryRow[]> {
  const { data } = await api.get<InventoryRow[]>("/inventory", {
    params: { locationId },
  });
  return data;
}

/** Alias used elsewhere (ScanPage) */
export const getInventoryByLocation = getInventory;

/** POST /api/inventory/adjust  Body: { locationId, productId, change } */
export async function adjustInventory(payload: {
  locationId: number;
  productId: number;
  change: number; // +n to add, -n to remove
}): Promise<{ locationId: number; productId: number; quantity: number }> {
  const { data } = await api.post("/inventory/adjust", payload);
  return data;
}
