import type {Hotel} from './types.js';
export function cheapest(a:Hotel[], b:Hotel[]):Hotel|null {
 return [...a,...b].sort((x,y)=>x.price-y.price || x.supplier.localeCompare(y.supplier) || x.hotelId.localeCompare(y.hotelId))[0] ?? null;
}
