import assert from 'node:assert/strict';
import { downloads, windowsVersion } from '../src/downloads.ts';

const manifest = 'https://github.com/RishiNxp/pitch-desktop/releases/latest/download/latest.json';

async function check(url, method) {
  assert.equal(new URL(url).origin, 'https://github.com');
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(url, { method, signal: AbortSignal.timeout(25000) });
    if (response.ok) return response;
    if (response.status < 500 || attempt === 2) throw new Error(url + ' returned ' + response.status);
    await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
  }
}

const latest = await (await check(manifest, 'GET')).json();
assert.equal(latest.version, windowsVersion, 'Review the latest Windows release before publishing');
assert.equal(latest.platforms['windows-x86_64'].url, downloads[0].url);
assert.ok(latest.platforms['windows-x86_64'].signature);
for (const { url, bytes } of downloads) {
  const response = await check(url, 'HEAD');
  assert.equal(Number(response.headers.get('content-length')), bytes, url);
  assert.equal(new URL(response.url).protocol, 'https:');
  console.log('Verified', url, bytes);
}
