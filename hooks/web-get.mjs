#!/usr/bin/env node
// 資料庫の検索専用の道具（2026-11-22）。読むだけ：GET だけ・行き先は下の表だけ・ファイルを読まない・書かない。
//   node hooks/web-get.mjs <住所> [名前=値 ...]
//   例：node web-get.mjs https://archive.org/advancedsearch.php "q=berlin airlift" "fl[]=identifier" output=json
// Guard が curl の文字を読み分けて免除する代わりに、この道具を使う（免除は2回とも穴が出た。Review S-2026-11-22-12・13）。
// hooks/ に置くのは守りの要として扱うため：行き先を足す・緩めるには Boss の確認画面が要る。

import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const ID = '(?:[A-Za-z0-9_.-]|%20)+';
/** 行き先：名前 → 道の形と、必ず要る引数 */
const ROUTES = new Map([
  ['archive.org', { path: new RegExp(`^/(advancedsearch\\.php|metadata/${ID})$`) }],
  ['images-api.nasa.gov', { path: new RegExp(`^/(search|(asset|metadata)/${ID})$`) }],
  ['commons.wikimedia.org', { path: /^\/w\/api\.php$/, must: { action: 'query' } }],
]);
export const LIMIT = { value: 300, url: 2000 };

/** 読みに行く住所を作る。形に合わなければ throw */
export function buildUrl(args) {
  const [address, ...pairs] = args;
  if (!address) throw new Error('使い方：node web-get.mjs <住所> [名前=値 ...]');
  const url = new URL(address);
  if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash) throw new Error('https の住所だけ（名前・鍵・port・# は付けない）');
  const route = ROUTES.get(url.hostname);
  if (!route) throw new Error(`行き先は ${[...ROUTES.keys()].join('・')} だけ`);
  if (!route.path.test(url.pathname)) throw new Error(`読むだけの入口ではない：${url.pathname}`);
  for (const pair of pairs) {
    const at = pair.indexOf('=');
    if (at < 1) throw new Error('引数は 名前=値 だけ');
    url.searchParams.append(pair.slice(0, at), pair.slice(at + 1));
  }
  for (const [name, value] of url.searchParams) {
    if (!/^[A-Za-z0-9_.[\]-]{1,40}$/.test(name)) throw new Error('名前の形が違う');
    if (value.length > LIMIT.value || /\p{Cc}/u.test(value)) throw new Error(`値は1行・${LIMIT.value}字まで（検索語の長さ）`);
  }
  for (const [name, value] of Object.entries(route.must ?? {})) {
    const got = url.searchParams.getAll(name);
    if (got.length !== 1 || got[0] !== value) throw new Error(`${name}=${value} だけ`);
  }
  if (url.href.length > LIMIT.url) throw new Error('住所が長すぎる');
  return url;
}

/** GET して中身を返す。ほかの場所へ飛ばされたら止める */
export async function webGet(args, get = fetch) {
  const url = buildUrl(args);
  const res = await get(url.href, {
    method: 'GET',
    redirect: 'error',
    credentials: 'omit',
    headers: { 'user-agent': 'research-script/1.0' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  try {
    process.stdout.write(await webGet(process.argv.slice(2)));
  } catch (e) {
    process.stderr.write(`web-get：${e instanceof Error ? e.message : String(e)}\n`);
    process.exitCode = 1;
  }
}
