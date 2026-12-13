#!/usr/bin/env node
// Uruchamiaj tylko z zaufanym silnikiem z wersjonowanego raportu.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const template = fs.readFileSync(path.join(__dirname, '..',
  '2026-12-11-match-po-makale-kopernik-poznan', 'index.html'), 'utf8');
const source = template.match(/<script id="embedded"[^>]*>([^<]+)<\/script>/)[1];
const code = Buffer.from(source, 'base64').toString('utf8');
const context = {
  self: {location: {href: 'blob:offline'}}, WorkerGlobalScope: class {},
  console, WebAssembly, atob, TextDecoder, TextEncoder, performance, setTimeout, clearTimeout
};
const engine = vm.runInNewContext(code + '\n;({solver, position, evaluate})', context);
const seats = 'NESW', suits = 'SHDC', strains = [4,0,1,2,3];

function check(condition, message) { assert.ok(condition, message); }
function calculate(dds, d) {
  const hands = d.cards.split(' ');
  check(hands.length === 4 && hands.every(h => /^[2-9TJQKA]*([.][2-9TJQKA]*){3}$/.test(h)),
    'Oczekiwano czterech rąk PBN w kolejności N E S W');
  const p = engine.position([], d.cards, {seat:0});
  check(p.hands.every(h=>h.length===13) && new Set(p.hands.flat()).size===52, 'Niepełna talia lub duplikat');
  const moves = {};
  const dd = {};
  for (const [seat, dir] of [...seats].entries()) {
    const start = engine.position([], d.cards, {seat});
    moves[dir] = strains.map(trump => engine.evaluate(dds, start, trump, seat));
    dd[dir] = moves[dir].map(m => {
      check(Object.keys(m).length===13, 'DDS nie zwrócił 13 wistów');
      return Math.min(...Object.values(m));
    });
    if (d.allDD?.[dir]) assert.deepEqual(dd[dir], d.allDD[dir], 'Niezgodność z DD dla ' + dir);
  }
  d.allDD = dd;
  for (const id of ['open','closed']) {
    const t = d[id];
    if (t===null) continue;
    check(t && [...seats].includes(t.declarer) && /^[1-7](?:NT|[SHDC])X{0,2}$/.test(t.contract),
      'Sprawdź kontrakt i rozgrywającego na stole ' + id);
    t.seat = seats.indexOf(t.declarer);
    t.trump = (suits+'N').indexOf(t.contract[1]);
    t.dd = dd[t.declarer];
    const byStrain = moves[t.declarer];
    t.leads = byStrain[strains.indexOf(t.trump)];
    check(Object.hasOwn(t.leads, t.lead), 'Brak lub nielegalny wist na stole ' + id);
    t.after = byStrain.map(m => m[t.lead]);
    check(/^(=|[+-]\d+)$/.test(t.result), 'Brak wyniku na stole ' + id);
    t.actual = 6 + Number(t.contract[0]) + (t.result==='=' ? 0 : Number(t.result));
    check(t.actual>=0 && t.actual<=13, 'Wynik poza zakresem na stole ' + id);
  }
}
async function main() {
  const file = process.argv[2];
  check(file, 'Użycie: node scripts/dds.cjs mecz.json > obliczone.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  check(Array.isArray(data) && data.length, 'Oczekiwano tablicy rozdań');
  const dds = await engine.solver;
  for(const d of data) {
    try { calculate(dds, d); }
    catch (e) { throw new Error('Rozdanie ' + d.board + ' — ' + e.message); }
  }
  process.stdout.write(JSON.stringify(data, null, 2)+'\n');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
