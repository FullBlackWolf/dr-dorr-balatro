import fs from 'node:fs/promises';

const sources = [
  ['home', 'https://countapi.mileshilliard.com/api/v1/get/fullblackwolf_dr_dorr_home_love_20261128_9b8e21', 'value'],
  ['mod', 'https://dorr-hearts-counter.snowfox-8392.chatgpt.site/api/balatro-hearts', 'count'],
];
const results = await Promise.all(sources.map(async ([name, url, field]) => {
  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(name + ' returned HTTP ' + response.status);
  const value = (await response.json())[field];
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(name + ' returned an invalid count');
  return [name, value];
}));
const snapshot = { ...Object.fromEntries(results), checkedAt: new Date().toISOString() };
await fs.writeFile(process.argv[2] ?? 'heart-stats.json', JSON.stringify(snapshot, null, 2) + '\n');
console.log(JSON.stringify(snapshot));
