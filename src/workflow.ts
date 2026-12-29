import {proxyActivities, CancellationScope, ApplicationFailure} from '@temporalio/workflow';
import type * as activities from './activities';
import type {Search, Supplier, Hotel} from './types';
import {cheapest} from './compare';
const {fetchSupplier}=proxyActivities<typeof activities>({startToCloseTimeout:'2 seconds',scheduleToCloseTimeout:'5 seconds',retry:{initialInterval:'200 milliseconds',backoffCoefficient:2,maximumAttempts:3}});
export async function searchHotels(input:Search):Promise<Hotel>{
 const scopes=[new CancellationScope({cancellable:true}),new CancellationScope({cancellable:true})];
 const call=(s:Supplier,i:number)=>scopes[i].run(()=>fetchSupplier(s,input));
 const results=await Promise.allSettled([call('A',0),call('B',1)]);
 const success=results.filter((r):r is PromiseFulfilledResult<Hotel[]>=>r.status==='fulfilled');
 if(!success.length) throw ApplicationFailure.nonRetryable('Both suppliers failed or timed out','SUPPLIERS_FAILED');
 const best=cheapest(success[0].value,success[1]?.value ?? []);
 if(!best) throw ApplicationFailure.nonRetryable('No hotels found','NO_HOTELS');
 return best;
}
