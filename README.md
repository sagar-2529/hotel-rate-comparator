# Hotel Rate Comparator
Basic React + Express + Temporal TypeScript project.

## Setup
Install Node.js 20+, Docker and the Temporal CLI. Start Temporal locally:

```bash
temporal server start-dev
```
In another terminal:

```bash
npm install
npm run backend
```
In two additional terminals:

```bash
npm run worker
npm run frontend
```
Open http://localhost:5173. API runs at port 3000; Temporal UI at http://localhost:8233.

## Tests
```bash
npm test
npm run build
```
Workflow tests download/use a Temporal test server and may need network access on first run.

## Mock supplier scenarios
Both suppliers default to normal results. To exercise a behavior manually, append `&mode=delay`, `timeout`, `empty`, `error`, or `fail-twice` to the supplier URL. Example:
```bash
curl 'http://localhost:3000/supplierA/hotels?city=Delhi&mode=fail-twice'
```
POST `/mock/reset` resets mock retry counters. The default mock prices make A the cheapest. The tests inject activity implementations to simulate all scenarios without configuring mock modes.

## Assumptions and limitations
- The workflow returns the single cheapest hotel across both supplier lists, not one result per hotel. Equal prices prefer A, then hotel ID.
- Prices are mock numeric values without a specified currency.
- Each supplier has a 5-second total activity deadline, including retries (maximum 3 attempts). A slow activity is timed out/cancelled by Temporal; the other supplier is still awaited. The mock server's artificial timer may finish after the activity has been cancelled.
- The client supplies a unique request ID so it can cancel its workflow. Cancellation requests stop the workflow and activities; the UI confirms only that the server accepted the cancellation request.
- In-memory mock retry counters reset when the server restarts. No database or production authentication is included.
- For deployment, frontend, backend and worker can be run as separate processes; configure `TEMPORAL_ADDRESS` and `API_BASE_URL` as needed.
