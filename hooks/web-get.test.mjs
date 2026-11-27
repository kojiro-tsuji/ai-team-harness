// 検索専用の道具（web-get.mjs）のテスト。通信しない
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildUrl, webGet } from './web-get.mjs';

const IA = 'https://archive.org/advancedsearch.php';
const CO = 'https://commons.wikimedia.org/w/api.php';

test('資料庫の検索の住所だけ作れる', () => {
  const u = buildUrl([IA, 'q=("berlin airlift") AND mediatype:movies', 'fl[]=identifier', 'fl[]=title', 'output=json']);
  assert.deepEqual(u.searchParams.getAll('fl[]'), ['identifier', 'title']);
  buildUrl(['https://archive.org/metadata/gov.archives.arc.13084']);
  buildUrl(['https://images-api.nasa.gov/search', 'q=hubble 1993', 'media_type=video']);
  buildUrl(['https://images-api.nasa.gov/asset/GSFC_20190423_HST_m13176_TTSM1']);
  buildUrl([CO, 'action=query', 'gsrsearch=filetype:video Hubble’s']);
  assert.equal(buildUrl([IA, 'q=@notes.md']).searchParams.get('q'), '@notes.md'); // @ はただの文字。ファイルは読まない
});

test('ほかの行き先・書く入口・長い物は断る', () => {
  for (const args of [
    [], ['https://example.com/search'], ['http://archive.org/advancedsearch.php'], ['https://archive.org.example.com/advancedsearch.php'],
    ['https://archive.org./advancedsearch.php'], ['https://u:p@archive.org/advancedsearch.php'], ['https://archive.org:8443/advancedsearch.php'],
    ['https://example.com@evil.example/advancedsearch.php'], ['https://web.archive.org/save/x'], ['https://archive.org/services/search'],
    ['https://archive.org/metadata/../services/x'], ['https://archive.org/metadata/a%2F..%2Fb'], ['https://s3.us.archive.org/x'],
    [CO], [CO, 'action=edit'], [CO, 'action=query', 'action=edit'], [`${CO}?action=login`, 'action=query'],
    [IA, 'q'], [IA, 'bad name=x'], [IA, `q=${'x'.repeat(301)}`], [IA, 'q=1行目\n2行目'],
    [IA, ...Array.from({ length: 9 }, (_, i) => `a${i}=${'x'.repeat(290)}`)],
  ]) {
    assert.throws(() => buildUrl(args), JSON.stringify(args).slice(0, 120));
  }
});

test('GET だけ・飛ばされない・体を付けない', async () => {
  let seen;
  const text = await webGet([IA, 'q=x'], async (url, o) => {
    seen = { url, ...o };
    return { ok: true, text: async () => '{}' };
  });
  assert.equal(text, '{}');
  assert.equal(seen.method, 'GET');
  assert.equal(seen.redirect, 'error');
  assert.equal(seen.body, undefined);
  await assert.rejects(webGet([IA], async () => ({ ok: false, status: 429 })), /429/);
});
