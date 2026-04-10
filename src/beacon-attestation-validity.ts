import { BASE_URL, ITERATIONS, THROTTLE, post } from './shared';

// ─── Fixtures ────────────────────────────────────────────────────────
const EPOCH = '439901';
const RESULT = {
  validator_index: "2196988",
  head: "136319",
  target: "253625",
  source: "136672",
  inactivity: "0"
};

// ─── Verify ──────────────────────────────────────────────────────────
function matches(data: any): boolean {
  const reward = data?.data?.total_rewards?.find(
    (r: any) => r.validator_index === RESULT.validator_index,
  );
  return reward?.head       === RESULT.head
      && reward?.target     === RESULT.target
      && reward?.source     === RESULT.source
      && reward?.inactivity === RESULT.inactivity;
}

// ─── Main ────────────────────────────────────────────────────────────
async function main() {
  console.log(`Validity: ${ITERATIONS}x | throttle: ${THROTTLE.limit}/${THROTTLE.interval}ms\n`);

  let line = '';
  const results = await Promise.all(
    Array.from({ length: ITERATIONS }, () =>
      post(`${BASE_URL}/eth/v1/beacon/rewards/attestations/${EPOCH}`, [RESULT.validator_index])
        .then(r => {
          line += r.status !== 'ok' ? '-' : matches(r.data) ? '+' : '~';
          process.stdout.write(`\r${line}`);
          return r;
        }),
    ),
  );
  process.stdout.write('\n');

  const ok       = results.filter(r => r.status === 'ok').length;
  const match    = results.filter(r => r.status === 'ok' && matches(r.data)).length;
  const notFound = results.filter(r => r.status === '404').length;
  const fail     = results.filter(r => r.status === 'fail').length;

  console.log(`\n── Results ──`);
  console.log(`  OK:    ${ok}/${ITERATIONS} (${((ok / ITERATIONS) * 100).toFixed(1)}%)`);
  console.log(`  Match: ${match}/${ok}`);
  console.log(`  404:   ${notFound}`);
  console.log(`  Fail:  ${fail}`);
}

main().catch(err => { console.error(err.message); process.exit(1) });
