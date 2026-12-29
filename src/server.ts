import express from 'express';
import cors from 'cors';
import {Client,Connection,WorkflowFailedError} from '@temporalio/client';
import type {Behavior,Supplier} from './types.js';
const app=express(); app.use(cors()); app.use(express.json());
const client=new Client({connection:await Connection.connect({address:process.env.TEMPORAL_ADDRESS ?? 'localhost:7233'})});
const validDate=(s:unknown):s is string=>typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
app.post('/api/search-hotels',async(req,res)=>{
 const {city,checkIn,checkOut,requestId}=req.body ?? {};
 if(typeof city!=='string'||!city.trim()||!validDate(checkIn)||!validDate(checkOut)||checkOut<=checkIn||typeof requestId!=='string'||!/^[\w-]{1,100}$/.test(requestId)){res.status(400).json({error:'Enter a city and valid dates (check-out after check-in), and a request ID.'});return;}
 try{const handle=await client.workflow.start('searchHotels',{taskQueue:'hotel-search',workflowId:requestId,args:[{city:city.trim(),checkIn,checkOut}]}); const result=await handle.result();res.json(result);}
 catch(e){let cause:unknown=e;while(cause instanceof Error && 'cause' in cause && cause.cause)cause=cause.cause; const msg=cause instanceof Error?cause.message:'Search failed';res.status(e instanceof WorkflowFailedError?502:503).json({error:msg.includes('No hotels found')?'No hotels found':msg.includes('Both suppliers')?'Both suppliers failed or timed out':'Search failed or was cancelled. Please try again.'});}
});
app.delete('/api/search-hotels/:id',async(req,res)=>{try{await client.workflow.getHandle(req.params.id).cancel();res.status(202).json({message:'Cancellation requested'});}catch{res.status(404).json({error:'Search not found or already finished'});}});
const counts=new Map<string,number>();
app.post('/mock/reset',(_req,res)=>{counts.clear();res.sendStatus(204);});
app.get('/supplier:supplier/hotels',async(req,res)=>{
 const s=req.params.supplier.toUpperCase() as Supplier;if(s!=='A'&&s!=='B'){res.sendStatus(404);return;}
 const city=String(req.query.city ?? ''); const mode=String(req.query.mode ?? 'normal') as Behavior;
 const key=`${s}:${city}`;const count=(counts.get(key)??0)+1;counts.set(key,count);
 if(mode==='delay')await new Promise(r=>setTimeout(r,3000));
 if(mode==='timeout')await new Promise(r=>setTimeout(r,8000));
 if(mode==='error'||(mode==='fail-twice'&&count<=2)){res.status(500).json({error:'Simulated supplier error'});return;}
 if(mode==='empty'){res.json([]);return;}
 res.json([{hotelId:'hotel-1',name:`${city} Central Hotel`,price:s==='A'?100:120,supplier:s},{hotelId:'hotel-2',name:`${city} Grand Hotel`,price:s==='A'?150:130,supplier:s}]);
});
app.listen(3000,()=>console.log('API and mock suppliers: http://localhost:3000'));
