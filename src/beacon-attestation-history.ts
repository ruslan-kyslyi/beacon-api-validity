import { BASE_URL, post } from './shared';

// ─── Config ──────────────────────────────────────────────────────────
const VALIDATOR_INDEX  = '2116987';
const GENESIS_TS       = 1606824023;  // mainnet genesis Unix timestamp
const SECONDS_PER_EPOCH = 384;        // 32 slots × 12 s
const EPOCHS_PER_WEEK   = 1575;       // ≈ 7d / 6.4 min
const EPOCHS_PER_HOUR   = Math.floor(3600 / SECONDS_PER_EPOCH); // 9

// ─── Helpers ─────────────────────────────────────────────────────────
const currentEpoch = () =>
  Math.floor((Date.now() / 1000 - GENESIS_TS) / SECONDS_PER_EPOCH);

const epochToDate = (epoch: number) =>
  new Date((GENESIS_TS + epoch * SECONDS_PER_EPOCH) * 1000)
    .toISOString().slice(0, 10);

function fmtReward(data: any): string {
  const r = data?.data?.total_rewards?.find(
    (r: any) => r.validator_index === VALIDATOR_INDEX,
  );
  if (!r) return 'not found';
  const total = Number(r.head) + Number(r.target) + Number(r.source) + Number(r.inactivity);
  return String(total);
}

// ─── Main ────────────────────────────────────────────────────────────
async function main() {
  const now    = currentEpoch() - EPOCHS_PER_HOUR;
  const epochs = Array.from({ length: 13 }, (_, i) => now - i * EPOCHS_PER_WEEK);

  console.log(`Validator: ${VALIDATOR_INDEX}`);
  console.log(`Epochs:    ${now} → ${epochs.at(-1)}\n`);
  console.log(`${'Epoch'.padEnd(8)}  ${'Date'.padEnd(12)}  ${''.padEnd(4)}  ${'ms'.padStart(5)}   Rewards`);
  console.log('─'.repeat(75));

  for (const [i, epoch] of epochs.entries()) {
    const label = i === 0 ? 'now' : `-${i}w`;
    const t0    = performance.now();
    const r     = await post(`${BASE_URL}/eth/v1/beacon/rewards/attestations/${epoch}`, [VALIDATOR_INDEX]);
    const ms    = (performance.now() - t0).toFixed(0).padStart(5);
    const info  = r.status !== 'ok'
      ? (r.status === '404' ? '404' : `fail: ${r.error}`)
      : fmtReward(r.data);
    console.log(`${String(epoch).padEnd(8)}  ${epochToDate(epoch).padEnd(12)}  ${label.padEnd(4)}  ${ms}ms  ${info}`);
  }
}

main().catch(err => { console.error(err.message); process.exit(1) });
