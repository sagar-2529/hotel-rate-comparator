import {Worker} from '@temporalio/worker';
import {fileURLToPath} from 'node:url';
import * as activities from './activities.js';
const worker=await Worker.create({workflowsPath:fileURLToPath(new URL('./workflow.ts',import.meta.url)),activities,taskQueue:'hotel-search'});
await worker.run();
