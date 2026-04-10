# Beacon Rewards Test Suite

Validity-tests and historical checks for Ethereum Beacon Chain reward endpoints.

## Setup

```
npm install
```

Set node URL in .env:

```
BASE_URL=https://<your-node>
AUTH_HEADER=          # optional, e.g. Bearer <token>
```

## Scripts

### `npm run all`

Runs `attestation` → `sync-committee` → `history` in sequence.

### `npm run attestation`

Validity-tests `POST /eth/v1/beacon/rewards/attestations/{epoch}` with 50 concurrent requests.  
Verifies each response matches the hardcoded `RESULT` fixture.

Output: a live-updating string of `+` (ok + match), `~` (ok, wrong data), `-` (fail/404).

Fixtures to configure in `src/beacon-attestation-validity.ts`:
- `EPOCH` — epoch to query
- `RESULT` — expected reward values for the validator

### `npm run sync-committee`

Validity-tests `POST /eth/v1/beacon/rewards/sync_committee/{slot}`.  
Before the Validity loop, fetches `GET /eth/v1/beacon/states/{slot}/sync_committees` to confirm the validator is in the committee for that slot.

Fixtures to configure in `src/beacon-sync-committee-validity.ts`:
- `SLOT` — slot to query
- `RESULT.validator_index` — validator to check
- `RESULT.reward` — expected reward value

### `npm run history`

Fetches attestation rewards for the last 3 months at weekly intervals, starting from 1 hour ago.  
Outputs epoch, date, relative offset (`now`, `-1w`, `-2w`, …), request latency, and total reward (head + target + source + inactivity).

Fixture to configure in `src/beacon-attestation-history.ts`:
- `VALIDATOR_INDEX`

## Output legend

| char | meaning |
|------|---------|
| `+`  | response ok, data matches fixture |
| `~`  | response ok, data does not match |
| `-`  | 404 or request failed |
