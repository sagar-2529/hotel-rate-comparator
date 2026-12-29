import {Context, ApplicationFailure} from '@temporalio/activity';
import type {Search,Supplier,Hotel} from './types.js';
export async function fetchSupplier(supplier:Supplier,input:Search):Promise<Hotel[]>{
 const base=process.env.API_BASE_URL ?? 'http://localhost:3000';
 const url=new URL(`${base}/supplier${supplier}/hotels`);
 Object.entries(input).forEach(([k,v])=>url.searchParams.set(k,v));
 const response=await fetch(url,{signal:Context.current().cancellationSignal});
 if(!response.ok){const message=`Supplier ${supplier}: HTTP ${response.status}`; if(response.status<500) throw ApplicationFailure.nonRetryable(message,'BAD_REQUEST'); throw new Error(message);}
 return response.json() as Promise<Hotel[]>;
}
