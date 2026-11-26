// Planları node'da hesaplar, raporu ve tekrar-önleme günlüğünü yazar: node tools/plan-report.mjs
import {build} from 'esbuild';
import fs from 'node:fs';
await build({entryPoints: ['src/videos/index.ts'], bundle: true, platform: 'node', format: 'esm', outfile: 'node_modules/.cache/plans.mjs',
  external: ['remotion', '@remotion/*', 'react', 'react-dom'], loader: {'.json': 'json'}, logLevel: 'error', jsx: 'automatic'});
const {PLANS} = await import('../node_modules/.cache/plans.mjs?' + Date.now());
const log = [];
for (const {plan} of PLANS) {
  console.log(`\n== ${plan.id} (${(plan.frames / 30).toFixed(1)} sn)`);
  plan.scenes.forEach((s) => console.log(`  ${(s.from / 30).toFixed(2).padStart(6)}s  ${s.key.padEnd(10)} ${s.tone.padEnd(5)} in:${s.transitionIn.padEnd(12)} cam:${s.camera.padEnd(9)} cap:${s.caption}`));
  plan.report.forEach((r) => console.log('  · ' + r));
  console.log(`  · sfx: ${plan.sfx.length} işaret, maskot: ${plan.mascot.length} görünüm`);
  log.push({id: plan.id, opening: plan.scenes[0].key, tone0: plan.scenes[0].tone, scenes: plan.scenes.map((s) => s.key), transitions: plan.scenes.map((s) => s.transitionIn), cameras: plan.scenes.map((s) => s.camera), mascotPoses: plan.mascot.map((m) => m.pose)});
}
fs.writeFileSync('data/variation-log.json', JSON.stringify(log, null, 1));
