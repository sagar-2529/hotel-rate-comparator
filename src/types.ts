export type Supplier = 'A' | 'B';
export interface Search { city:string; checkIn:string; checkOut:string }
export interface Hotel { hotelId:string; name:string; price:number; supplier:Supplier }
export type Behavior = 'normal'|'delay'|'timeout'|'empty'|'error'|'fail-twice';
