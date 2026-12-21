#!/usr/bin/env node
/* Headless smoke test for azo-drill-deck.html.
   Covers the facility deck (data spine and honesty guards), the builder and notes, the published
   procedures, the flight strips, the fly block and the drill builder.
   Usage: node smoke-test.mjs [path-to-html]   (default: azo-drill-deck.html)
   Exits nonzero on any exception or failed assertion.

   There is no Node on the owner's machine (root CLAUDE.md section 12), so this harness is run
   through smoke-test-browser.html in this folder, served over local HTTP. That is the same checks
   in another engine, not `node smoke-test.mjs`. */
import fs from 'node:fs';

const path = process.argv[2] || 'azo-drill-deck.html';
const html = fs.readFileSync(path, 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
/* every script in the page is an extension block, in dependency order.
   THIS COUNT IS A GUARD, NOT A FORMALITY: update it in the same commit that adds a block. */
const EXPECTED_BLOCKS = 8;
const blocks = scripts;
if (blocks.length !== EXPECTED_BLOCKS) { console.error("FAIL: expected " + EXPECTED_BLOCKS + " extension blocks, found " + blocks.length); process.exit(1); }

/* ---- minimal DOM stubs ---- */
const els = {};
const el = id => els[id] ||= {
  id, innerHTML: '', textContent: '', value: '', className: '',
  classList: { toggle(){}, add(){}, remove(){} },
  dataset: {}, style: {}, scrollIntoView(){}, focus(){},
  firstChild: null, nextSibling: null, parentNode: { insertBefore(){}, appendChild(){}, removeChild(){} },
  appendChild(){}, insertBefore(){},
  getAttribute(){ return null; },
  setAttribute(){},
  addEventListener(){},
  querySelector(){ return null; },
  querySelectorAll(){ return []; }
};
const wrapStub = {
  querySelector: s => (s === 'footer' ? el('footer') : null),
  insertBefore(){}, appendChild(){}
};
globalThis.document = {
  readyState: 'complete',
  head: { appendChild(){} },
  body: wrapStub,
  title: '',
  createElement: () => ({
    textContent: '', innerHTML: '', className: '', id: '', style: {},
    firstChild: null, appendChild(){}, insertBefore(){},
    addEventListener(){}, getAttribute(){ return null; }, setAttribute(){},
    querySelector(){ return null; }, querySelectorAll(){ return []; }
  }),
  getElementById: id => el(id),
  querySelector: s => (s === '.wrap' ? wrapStub : null),
  querySelectorAll: () => [],
  addEventListener: (_, fn) => fn()
};
globalThis.window = globalThis;
/* the deck's clock is driven by hand (FL.step), so a timer never needs to fire; stubbing it also lets Node exit */
globalThis.setInterval = () => 1;
globalThis.localStorage = {
  _d: {},
  getItem(k){ return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem(k, v){ this._d[k] = String(v); },
  removeItem(k){ delete this._d[k]; }
};

let checks = 0;
const ok = label => { checks++; console.log('ok  ', label); };
const fail = (label, detail) => { console.error('FAIL:', label, detail === undefined ? '' : '— ' + detail); process.exit(1); };
const assert = (label, cond, detail) => { if (!cond) fail(label, detail); ok(label); };

try {
  for (const js of blocks) eval(js);

  const DD = globalThis.DD;
  assert('the AZO deck exports window.DD and says it is AZO', !!DD && DD.facility === 'AZO');
  assert('the builder block exports window.ddb', !!globalThis.ddb);

  /* ============ 1. Positions - Great Lakes 7110.65A 2-2, 2-3, Appendix B ============ */
  const P = DD.POSITIONS;
  assert('six West Wall sectors', P.length === 6, 'got ' + P.length);
  assert('the sectors are the six named in the order', P.map(p => p.name).sort().join() === 'BELLS,BRONCO,GRIFFIN,LUMBERTOWN,SHORELINE,WHITECAP');
  assert('every position symbol is unique', new Set(P.map(p => p.sym)).size === 6);
  assert('every frequency is unique', new Set(P.map(p => p.freq)).size === 6);
  assert('every callsign is unique and follows AZO_x_APP', new Set(P.map(p => p.call)).size === 6 && P.every(p => /^AZO_[A-Z]_APP$/.test(p.call)));
  assert('every callsign letter is the position symbol', P.every(p => p.call.split('_')[1] === p.sym));
  assert('every frequency is in the 118-137 band', P.every(p => parseFloat(p.freq) >= 118 && parseFloat(p.freq) <= 137));
  assert('every position is West Wall', P.every(p => p.wall === 'west'));
  assert('GRIFFIN is the combined position', P.find(p => p.name === 'GRIFFIN').role === 'Combined position');
  assert('POS indexes every position by symbol', P.every(p => DD.POS[p.sym] === p && DD.posOf(p.sym) === p));
  assert('the East Wall neighbours are carried, three with a frequency and three without',
    DD.EAST_WALL.length === 6 && DD.EAST_WALL.filter(e => e.freq).length === 3 && DD.EAST_WALL.filter(e => e.freq === null).map(e => e.name).join() === 'OLDS,BUICK,BAY');

  /* The order publishes NO fold-up order beyond naming GRIFFIN the combined position (2-3), and the LOA 7.h pairs
     are a coordination rule, not a chain. So no position names an owner and the deck has no ownerOf. */
  assert('no position folds into another: the order publishes no chain', P.every(p => p.into === undefined || p.into === null) && DD.ownerOf === undefined);
  assert('four coordination pairs are carried, as pairs and not as a chain', DD.COORD_PAIRS.length === 4);

  /* ============ 2. Airports and the order's tables ============ */
  const APTS = DD.AIRPORTS;
  assert('six fields', APTS.map(a => a.icao).join() === 'KAZO,KBTL,KGRR,KMKG,KBIV,KHLM');
  assert('Park Township is not in CIFP and has no coordinate and no runway, and the deck says so by carrying nulls',
    APTS[5].lat === null && APTS[5].lon === null && APTS[5].runwaysCifp === null && APTS[5].runways === null);
  assert('Kalamazoo\'s order runways leave out 5 and 23, which CIFP does carry',
    APTS[0].runways.join() === '17,35,9,27' && APTS[0].runwaysCifp.join() === '05,09,17,23,27,35');
  assert('the departure areas are stated for the three fields that have them (4-4, 5-3, 6-3)', Object.keys(DD.DEP_AREAS).join() === 'KAZO,KGRR,KMKG');
  assert('twelve inter-sector handoff rows', DD.HANDOFF_ALTS.length === 12);
  assert('ten ZAU interface rows (LOA 5)', DD.ZAU_IFACE.length === 10);
  assert('ten local rules and four visual minima', DD.LOCAL.length === 10 && DD.VIS_MINIMA.length === 4);
  assert('the AZO field is the radial origin and is the VATGlasses airport coordinate the deck always quoted',
    DD.AZO0.lat === 42.234875 && DD.AZO0.lon === -85.552058);

  /* The beacon blocks: the LOA and the SOP disagree on where the VFR block starts, and the deck carries both. */
  assert('the LOA block and the SOP block both exist, and the conflict is stated, not resolved',
    DD.BEACON.loa === '0200-0277, 4200-4577, 5500-5537' && DD.BEACON.westWallVfr === '4500-4577 and 5500-5537' && /Not resolved here/.test(DD.BEACON.conflict));
  assert('a code inside the LOA blocks is accepted and a code outside is not', DD.codeInBlocks('0210') === true && DD.codeInBlocks('4300') === true && DD.codeInBlocks('7777') === false && DD.codeInBlocks('3101') === false);

  /* ============ 3. Honesty guards - nothing is invented ============ */
  const states = {}; DD.SLOTS.forEach(s => { states[s.id] = s.state; });
  assert('every slot carries a title, a source and a legal state',
    DD.SLOTS.every(s => s.title && s.src && ['verified', 'partial', 'empty'].includes(s.state)));
  assert('slot ids are unique', new Set(DD.SLOTS.map(s => s.id)).size === DD.SLOTS.length);
  assert('the six West Wall sector boundaries are an empty slot, not an invented one', states.boundary === 'empty' && Object.keys(DD.SECTORS).length === 0);
  assert('the TRSA depiction and the MVA map are empty', states.trsa === 'empty' && DD.TRSA === null && states.mva === 'empty');
  assert('the handoff identifiers are an empty slot (vNAS has them, the deck does not carry them yet)', states.handoff === 'empty');
  assert('routes is empty, and that is a two-source finding: CIFP codes no SID or STAR at a West Wall field', states.routes === 'empty' && Object.keys(DD.ROUTES).length === 0 && Object.keys(DD.DEPS).length === 0);
  assert('the lateral footprint is partial, below the order', states.footprint === 'partial' && states.coords === 'partial');
  assert('the order\'s own tables are verified', ['positions', 'hierarchy', 'deps', 'alts', 'zau', 'local', 'minima'].every(k => states[k] === 'verified'));
  assert('STANDING is empty - no AZO OJT session has been flown', DD.STANDING.length === 0 && states.standing === 'empty');
  assert('the notebook starts with no entries', globalThis.ddb.state.entries.length === 0);

  assert('the footprint is one ring of 32 vertices under a 10,000 ceiling that the SOP legend corroborates',
    DD.FOOTPRINT.points.length === 32 && DD.FOOTPRINT.ceiling === 10000);
  assert('the footprint names its source and its pin', /VATGlasses ZAU/.test(DD.FOOTPRINT.src) && /c469b42/.test(DD.FOOTPRINT.src));
  assert('Kalamazoo and Muskegon are inside the footprint and Lansing is not', DD.inFootprint(42.234875, -85.552058) === true && DD.inFootprint(43.169489, -86.238222) === true && DD.inFootprint(42.77, -84.59) === false);
  assert('the lid is 10,000: 10,000 is under it and 11,000 is not', DD.underLid(10000) === true && DD.underLid(11000) === false);

  /* ============ 4. Published procedures (CIFP 261001): checked and empty ============ */
  assert('the cycle is carried', DD.CIFP_CYCLE === '261001');
  assert('CIFP codes no SID and no STAR at any West Wall field, and that stays true',
    Object.keys(DD.STARS).length === 0 && Object.keys(DD.SIDS).length === 0 && Object.keys(DD.PFIX).length === 0);
  assert('so the strip contract has no arrival and no departure to offer',
    Object.keys(DD.stripProcs('STAR')).length === 0 && Object.keys(DD.stripProcs('SID')).length === 0);

  /* ============ 5. Pages ============ */
  assert('three pages in workflow order',
    /\{id:'setup',[^}]*'Set up a drill'/.test(blocks[1]) && /\{id:'fly',[^}]*'Fly it'/.test(blocks[1]) && /\{id:'notes',[^}]*'Notes and map'/.test(blocks[1]));
  assert('the deck persists under a key with no status word in it', /azo-drill-deck-v1/.test(blocks[1]));
  assert('the VATGlasses attribution is on the page (CC BY-NC-SA 4.0)', /VATGlasses/.test(html) && /CC BY-NC-SA/.test(html));
  assert('the beacon reminder wraps the player\'s send and says it is a reminder, not a judgement',
    typeof globalThis.azoflySend === 'function' && /reminder, not a judgement/i.test(blocks[blocks.length - 1]));


  /* ============ The strip row, the fly block and the drill builder ============
     The aircraft fly the facility's own published tracks, straight between fixes, and the only
     numbers they carry are the ones the procedures block does. These checks hold that line: no
     coordinate is added, nothing that cannot be flown is flown without saying why, the generator is
     deterministic and builds only strips the strip block accepts, and an untouched drill never flags
     a published crossing the engine itself should have met. Adapted from ZMP/R90/smoke-test.mjs. */
  const NSO = globalThis.DD;
  const FL = globalThis.fly, DR = globalThis.drill, ST11 = globalThis.strip, FF = globalThis.FLY_FACILITY;
  const iFly = blocks.findIndex(b => /\nwindow\.fly = \{/.test(b)), iDrill = blocks.findIndex(b => /\nwindow\.drill = \{/.test(b));
  const HAS_PROCS = Object.keys(NSO.STARS || {}).length + Object.keys(NSO.SIDS || {}).length > 0;

  assert('the strip block exports window.strip with its 50-strip ceiling', !!ST11 && ST11.MAX === 50);
  assert('the drill block directly follows the fly block', iFly >= 0 && iDrill === iFly + 1, iFly + ',' + iDrill);
  assert('the fly block exports window.fly and the drill block window.drill', !!FL && typeof FL.load === 'function' && typeof FL.transmit === 'function' && !!DR && typeof DR.generate === 'function');
  assert('the fly contract names this facility and its namespace', FF.id === 'AZO' && FF.ns === 'DD', FF.id + ' ' + FF.ns);
  assert('the fly block has something to fly: a published track, or at AZO an overflight', FL.haveProcs === true, String(FL.haveProcs));
  assert('the drill contract names this facility and its own storage key, never the builder\'s', globalThis.DRILL_FACILITY.id === 'AZO' && DR.KEY !== 'azo-drill-deck-v1' && DR.KEY === 'azo-drill-deck-fly-v1' && !/skeleton|shell|tier/i.test(DR.KEY), DR.KEY);
  /* issue #70: the weather reader shares the builder's key, so the key is typed once and every writer merges */
  assert('the storage key is typed once, and the builder merges rather than overwriting the weather reader\'s wx', html.split("'azo-drill-deck-v1'").length === 2 && /if\(k ?!== ?'wx'\)|o\.flow ?= ?state\.flow/.test(html));
  assert('the fly and drill blocks carry no network call - the D-ATIS and weather fetch stays the only one', ![blocks[iFly], blocks[iDrill]].some(b => /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/.test(b)));
  assert('no standing item exists for the fly block to score against', NSO.STANDING.length === 0);

  /* The ceiling on a drill (owner, 2026-10-27): the master block holds it, the deck's add and drop call it. */
  {
    const pfx = ST11.prefix;
    const add = globalThis[pfx + 'Add'], drop = globalThis[pfx + 'Drop'], at = globalThis[pfx + 'RowAt'];
    const rowCount = () => { let n = 0; while (at(n)) n++; return n; };
    assert('the strip block says it is full at 50, not at 49', ST11.refuseAdd(50) === true && ST11.refuseAdd(49) === false);
    for (let i = 0; i < 60; i++) add();
    assert('sixty adds leave exactly fifty strips: the 51st is refused', rowCount() === 50, 'got ' + rowCount());
    drop(0);
    assert('a drop makes room again', rowCount() === 49, 'got ' + rowCount());
    add(); add();
    assert('and one add fills it back to fifty, no further', rowCount() === 50, 'got ' + rowCount());
  }

  /* every published procedure the deck carries builds a line out of its own coordinates, or is refused by name */
  let builtS = 0, builtD = 0, refused11 = 0; const bad11 = [];
  for (const apt of ST11.airportsHere()) {
    for (const kind of ['STAR', 'SID']) {
      const tab = (kind === 'SID' ? NSO.SIDS : NSO.STARS || {})[apt] || {};
      for (const id of Object.keys(tab)) {
        const s = ST11.blank();
        if (kind === 'SID') { s.role = 'departure'; s.dep = apt; s.sid = id; } else { s.role = 'arrival'; s.dest = apt; s.gate = id; }
        const T = FL.track(s);
        if (!T.ok) { refused11++; if (typeof T.note !== 'string' || T.note.length < 10) bad11.push(apt + ' ' + id + ': refused without a reason'); continue; }
        if (kind === 'SID') builtD++; else builtS++;
        let prev = -1;
        for (const p of T.pts) {
          if (p.cum < prev - 1e-9) bad11.push(apt + ' ' + id + ': distance runs backwards at ' + p.fix);
          prev = p.cum;
          if (p.field) continue;
          const ll = NSO.PFIX[p.fix], q = ll ? FL.xy(ll) : null;
          if (!q || Math.abs(q.x - p.x) > 1e-9 || Math.abs(q.y - p.y) > 1e-9) bad11.push(apt + ' ' + id + ': ' + p.fix + ' is not at the procedure table\'s own coordinate');
        }
        if (Math.abs(T.total - T.pts[T.pts.length - 1].cum) > 1e-9) bad11.push(apt + ' ' + id + ': total is not the last fix');
      }
    }
  }
  assert('every track is built from the procedure table\'s own coordinates, in order, and a refusal says why', bad11.length === 0, bad11.slice(0, 3).join('; '));
  assert('the deck builds a track when it carries procedures and flies none when it carries none', HAS_PROCS ? (builtS + builtD > 0) : (builtS + builtD === 0), builtS + ' STARs, ' + builtD + ' SIDs, ' + refused11 + ' refused');

  const ov = ST11.blank(); ov.role = 'overflight'; ov.entryR = '270'; ov.entryD = '40'; ov.exitR = '90'; ov.exitD = '40';
  const To = FL.track(ov);
  assert('an overflight flies the straight line between its two radial-and-distance points', To.ok && To.pts.length === 2 && Math.abs(To.total - 80) < 1e-6, JSON.stringify(To.total));
  const ov2 = ST11.blank(); ov2.role = 'overflight'; ov2.entryR = '270';
  assert('an overflight with a box empty is refused by name, not flown from a guess', !FL.track(ov2).ok && /entry radial and distance/.test(FL.track(ov2).note));

  assert('an altitude is read the way the strip box says it: hundreds under 1,000, FL, commas, and 0 is none',
    FL.parseAlt('80') === 8000 && FL.parseAlt('FL240') === 24000 && FL.parseAlt('11,000') === 11000 && FL.parseAlt('0') === null && FL.parseAlt('') === null);
  assert('spoken digits read as the number they are, so 11,000 is never 110', /11000/.test(FL.despell('descend and maintain one one thousand')) && /\b250\b/.test(FL.despell('reduce speed to two five zero')));

  /* the generator: same seed, same drill, and only strips the strip block accepts */
  const g1 = JSON.stringify(DR.generate(5, 6, 'both').strips), g2 = JSON.stringify(DR.generate(5, 6, 'both').strips);
  assert('the same seed builds the same drill', g1 === g2 && g1.length > 10);
  assert('a different seed builds a different drill', g1 !== JSON.stringify(DR.generate(6, 6, 'both').strips));
  let illegal11 = 0, unflyable11 = 0, gen11 = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = DR.generate(seed, 8, 'both');
    for (const s of g.strips) { gen11++; if (ST11.checkStrip(s, s.cs).length) illegal11++; }
    if (FL.validate({name:'g', strips:g.strips}).errs.length) unflyable11++;
  }
  assert('every generated strip is legal for this facility and every generated drill can be flown', gen11 > 0 && illegal11 === 0 && unflyable11 === 0, illegal11 + ' illegal, ' + unflyable11 + ' unflyable of ' + gen11);
  assert('a drill the engine cannot fly is refused by strip, not loaded',
    FL.load({name:'empty', strips:[]}).ok === false && FL.load({name:'two', strips:[Object.assign(ST11.blank(), {cs:'DAL1', alt:'100'}), Object.assign(ST11.blank(), {cs:'DAL1', alt:'100'})]}).ok === false);

  /* the engine, untouched: no published crossing the engine should have met is flagged */
  /* Every generated strip is judged. Until 2026-12-18 this sweep set aside the arrivals that started too far
     below a floor already passed (issue #79); the generator no longer builds them. */
  let miss11 = 0, flown11 = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const g = DR.generate(seed, 8, 'both');
    const r = FL.load({name:'sweep ' + seed, strips:g.strips, rate:0});
    if (!r.ok) continue;
    for (let i = 0; i < 2400; i++) FL.step(1);
    flown11 += g.strips.length;
    miss11 += FL.sim.feed.filter(f => /the published crossing|the published limit/.test(f.html)).length;
  }
  assert('an untouched generated drill never misses a published crossing or speed limit', flown11 > 0 && miss11 === 0, miss11 + ' missed over ' + flown11 + ' strips');

  /* the transmit box: one transmission carries as many instructions as a real one */
  const g3 = DR.generate(3, 6, HAS_PROCS ? 'arrivals' : 'both');
  assert('a drill of arrivals loads', FL.load({name:'tx', strips:g3.strips, rate:0}).ok === true);
  const A = FL.sim.ac[0];
  A.onFreq = true; A.spawnAt = 0;
  FL.transmit(A.cs + ' descend and maintain 11000, reduce speed to 250');
  assert('altitude and speed in one transmission are both taken, and the altitude is not cut short into a speed', A.altAsg === 11000 && A.spdAsg === 250, A.altAsg + ' / ' + A.spdAsg);
  FL.transmit(A.cs + ' fly heading 270');
  assert('a heading takes the aircraft off its published track', A.nav === 'hdg' && A.hdgTgt === 270 && A.via === false);
  const alt0 = A.altAsg; FL.transmit(A.cs + ' maintain 3000');
  assert('a bare maintain far from the current altitude is queried, not taken', A.altAsg === alt0);
  let pos11 = FF.positions(), me = pos11.find(p => p.self), tw = pos11.find(p => !p.self && p.open);
  /* a deck that opens only the seat by default: open one more position the way the page does, through the deck's own open set */
  if (!tw) {
    const openSet = (NSO.sim && Array.isArray(NSO.sim.open)) ? NSO.sim.open : (NSO.state && NSO.state.open) ? NSO.state.open : null;
    const other = pos11.find(p => !p.self);
    if (openSet && other) {
      if (Array.isArray(openSet)) openSet.push(other.id); else openSet[other.id] = 1;
      pos11 = FF.positions(); tw = pos11.find(p => !p.self && p.open);
    }
  }
  assert('there is a second open position to hand an aircraft to', !!me && !!tw);
  FL.transmit(A.cs + ' contact ' + me.freq);
  assert('a switch to the position you are working is refused', !A.handed);
  FL.transmit(A.cs + ' contact ' + tw.freq);
  assert('a switch to an open position by its own frequency hands the aircraft off', !!A.handed && A.handed.name === tw.name, JSON.stringify(A.handed));
  FL.transmit(FL.sim.ac[1].cs + ' contact 199.999');
  assert('a frequency no position in the deck is on is refused and says so', FL.sim.feed.some(f => /No position in this deck/.test(f.html)));

  const end11 = FL.end();
  assert('the debrief states that nothing is scored against a standing item', !!end11 && /No standing item is exercised/.test(globalThis.document.getElementById(FF.prefix + '-debriefbox').innerHTML));

  /* ============ The Set up page's anatomy, the scheduled events and the start-positions preview ============
     Issue #76, 2026-10-27. M98's Set up a drill page names its sub-panels, and the owner asked for the
     same names here. The events a drill schedules are notices the author typed, fired once by the
     player's clock; they re-plan nothing, grade nothing and add no number of their own. */
  const DF = globalThis.DRILL_FACILITY;
  const setupSrc = blocks.filter(b => b.indexOf('Position Setup') >= 0);
  assert('the builder block alone mounts Position Setup', setupSrc.length === 1);
  assert('Position Setup carries M98\'s four sub-panels, by name', ['Quick setups', 'Which seat are you working', 'Open around you', 'What that resolves to'].every(t => setupSrc[0].indexOf(t) >= 0));
  assert('the drill builder carries M98\'s sub-panels by name: Special observation, Landline events, Brief, Start positions',
    ['Special observation - the frame changes mid-drill', 'Landline events - the other side of the operation', 'Brief - what the drill is asking of you', 'Start positions - same geometry as the live scope'].every(t => blocks[iDrill].indexOf(t) >= 0));
  assert('the drill contract hands the builder this deck\'s own configurations, by id and name',
    typeof DF.configs === 'function' && DF.configs().every(c => typeof c.id === 'string' && c.id && typeof c.name === 'string' && c.name));
  assert('the drill contract states what its generator cannot build, and that nothing is graded', typeof DF.note === 'string' && /Nothing is graded/.test(DF.note));
  assert('a drill nobody edited schedules no event', DR.events().length === 0 && DR.ui().speci.on === false && DR.ui().lines.length === 0);

  const HAS_CFG = DF.configs().length > 0;
  const nEv = HAS_CFG ? 3 : 2, nSpeci = HAS_CFG ? 2 : 1;
  const evStrips = DR.generate(2, 4, HAS_PROCS ? 'arrivals' : 'both').strips;
  const cfg12 = HAS_CFG ? DF.configs()[0] : null;
  const evList = [
    {kind:'speci', at:30, ceil:'800 overcast', vis:'2', wind:'180 at 12', cat:'IFR'},
    {kind:'landline', at:60, from:'Tower', text:'Runway one two is closed.'},
    {kind:'speci', at:40},
    {kind:'landline', at:50, from:'Tower', text:'   '},
    {kind:'weather', at:10, text:'not an event'},
    {kind:'landline', text:'no time given'}
  ];
  if (HAS_CFG) evList.splice(2, 0, {kind:'speci', at:90, cfg:cfg12.id, cfgName:cfg12.name});
  const ld12 = FL.load({name:'events', brief:'Hold everything to two five zero.', strips:evStrips, rate:0, events:evList});
  assert('a drill with events loads, and says plainly which events it left out', ld12.ok === true && ld12.warns.filter(w => /left out/.test(w)).length === 4, JSON.stringify(ld12.warns));
  assert('only the events that say something are scheduled', FL.sim.events.length === nEv && FL.sim.events.every(e => e.fired === false));
  assert('the brief is stated in the feed before traffic', FL.sim.feed.some(f => /Brief: Hold everything to two five zero\./.test(f.html)));
  const feedAt = re => FL.sim.feed.filter(f => re.test(f.html)).length;
  for (let i = 0; i < 29; i++) FL.step(1);
  assert('nothing fires before its time', feedAt(/Special observation|on the landline/) === 0);
  FL.step(1);
  assert('a special observation fires when the clock reaches it, carrying exactly what the author typed',
    feedAt(/Special observation: ceiling 800 overcast, visibility 2, wind 180 at 12, flight category IFR\./) === 1);
  for (let i = 0; i < 30; i++) FL.step(1);
  assert('a landline call fires when the clock reaches it, from the side the author named, saying what the author typed',
    feedAt(/<b>Tower<\/b> on the landline: Runway one two is closed\./) === 1);
  for (let i = 0; i < 30; i++) FL.step(1);
  if (HAS_CFG) assert('a special observation that changes the configuration says the player does not re-plan strips already flying',
    FL.sim.feed.filter(f => f.html.indexOf('The configuration is now <b>') >= 0 && f.html.indexOf('does not re-plan') >= 0).length === 1);
  for (let i = 0; i < 60; i++) FL.step(1);
  assert('each event fires once and only once', feedAt(/Special observation/) === nSpeci && feedAt(/on the landline/) === 1 && FL.sim.events.every(e => e.fired === true));
  assert('no event is graded: STANDING is still empty and no event text claims a standing item', NSO.STANDING.length === 0 && !FL.sim.feed.some(f => /Special observation|on the landline/.test(f.html) && /standing item|graded|score/i.test(f.html)));

  /* the start positions are the player's own scope, drawn from strips that are not yet flying */
  const pvStrips = DR.generate(4, 5, 'both').strips;
  const pvAc = FL.sim.ac.length, pvFeed = FL.sim.feed.length;
  const pv = FL.preview(pvStrips);
  assert('the preview draws one target per flyable strip and names each strip it cannot draw', pv.count > 0 && pv.count + pv.skipped.length === pvStrips.length, pv.count + ' + ' + pv.skipped.length + ' of ' + pvStrips.length);
  assert('the preview is the live scope\'s own svg, relabelled, with nothing clickable in it', /<svg/.test(pv.svg) && /aria-label="Start positions"/.test(pv.svg) && !/Live scope/.test(pv.svg) && !/ onclick=/.test(pv.svg));
  assert('drawing the preview leaves the loaded drill and its feed alone', FL.sim.ac.length === pvAc && FL.sim.feed.length === pvFeed && FL.sim.events.length === nEv);
  const pv0 = FL.preview([]);
  assert('with no strips there is nothing to draw and the preview says so', pv0.count === 0 && pv0.svg === '' && pv0.skipped.length === 0);

  /* ============ 13. What the transmit box hears, and where generated traffic starts ============
     Issues #84, #79 and #85, 2026-12-18. The same section in every deck that carries the two masters.
     The two constants are this deck's own: whether it codes an arrival, and the ceiling it cites. */
  const ARR13 = false, CEIL13 = 10000;
  const line13 = (alt) => Object.assign(ST11.blank(), {cs:'DAL589', role:'overflight', rules:'IFR', type:'B738', engine:'jet', entryR:'270', entryD:'40', exitR:'90', exitD:'40', alt:String(alt), ias:'250', ckdIn:true});
  /* one transmission to a fresh aircraft level at 12,000: what it was assigned and what it said */
  const say13 = (text, alt) => {
    const r = FL.load({name:'phrase', strips:[line13(alt || 12000)], rate:0});
    if (!r.ok) throw new Error('the phrase drill did not load: ' + r.errs.join('; '));
    const A = FL.sim.ac[0]; A.onFreq = true;
    const h0 = A.hdg, out = FL.transmit('DAL589 ' + text) || {acks:[]};
    return {a:A, h0, alt:A.altAsg, spd:A.spdAsg, hdg:A.hdgTgt, said:out.acks.join(', '), acted:out.acted};
  };
  const wrong13 = (rows) => rows.filter(([text, want]) => {
    const g = say13(text);
    return ('alt' in want && g.alt !== want.alt) || ('spd' in want && g.spd !== want.spd) || ('hdg' in want && g.hdg !== want.hdg) || (want.said && !want.said.test(g.said));
  }).map(([text]) => { const g = say13(text); return '"' + text + '" gave ' + JSON.stringify([g.alt, g.spd, g.hdg, g.said]); });
  const word13 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const thou13 = [];
  for (let k = 1; k <= 23; k++) {
    const verb = k > 12 ? 'climb' : 'descend', spoken = String(k).split('').map(c => word13[+c]).join(' ');
    thou13.push([verb + ' and maintain ' + spoken + ' thousand', {alt:k * 1000, said:new RegExp('maintain ' + k + ',000')}]);
    thou13.push([verb + ' and maintain ' + String(k).split('').join(' ') + ' thousand', {alt:k * 1000}]);
    thou13.push([verb + ' and maintain ' + k + ' thousand', {alt:k * 1000}]);
  }
  thou13.push(['descend and maintain ten thousand', {alt:10000}], ['climb and maintain twenty three thousand', {alt:23000}], ['descend and maintain one zero thousand.', {alt:10000}]);
  let bad13 = wrong13(thou13);
  assert('every thousand spoken digit by digit is read as itself', bad13.length === 0, bad13.slice(0, 4).join('; '));
  bad13 = wrong13([
    ['descend and maintain 8 thousand 500', {alt:8500}], ['descend and maintain eight thousand five hundred', {alt:8500}],
    ['descend and maintain one one thousand five hundred', {alt:11500}], ['descend and maintain one zero thousand, five hundred', {alt:10500}],
    ['descend and maintain five thousand two hundred knots', {alt:5000, spd:200}], ['climb and maintain flight level two four zero', {alt:24000}],
    ['descend and maintain 11,000', {alt:11000}]]);
  assert('thousands and hundreds are read together, in words or digits', bad13.length === 0, bad13.join('; '));
  bad13 = wrong13([
    ['descend and maintain 5000, 210 knots', {alt:5000, spd:210}], ['descend and maintain 5000 210 knots', {alt:5000, spd:210}],
    ['descend and maintain five thousand, two one zero knots', {alt:5000, spd:210}], ['descend and maintain one zero thousand two ten knots', {alt:10000, spd:210}],
    ['reduce speed to 210, descend and maintain 5000', {alt:5000, spd:210}], ['reduce speed to two hundred ten knots', {spd:210}],
    ['descend and maintain 5000. Reduce speed to 210.', {alt:5000, spd:210}], ['fly heading 270, 210 knots', {hdg:270, spd:210}]]);
  assert('two numbers side by side are not run together', bad13.length === 0, bad13.join('; '));
  bad13 = wrong13([
    ['fly heading two seven zero', {hdg:270}], ['fly heading two seventy', {hdg:270}], ['fly heading three sixty', {hdg:0}], ['fly heading zero niner zero', {hdg:90}],
    ['turn left heading one eighty', {hdg:180}], ['reduce speed to two fifty', {spd:250}], ['reduce speed to one ninety', {spd:190}], ['maintain two one zero knots', {spd:210, alt:null}]]);
  assert('a heading or a speed said in groups is the number it says', bad13.length === 0, bad13.join('; '));
  bad13 = wrong13([
    ['descend and maintain 5000 270', {alt:null, said:/say again the altitude/}], ['descend and maintain 8.5', {alt:null, said:/say again the altitude/}],
    ['descend and maintain 500000', {alt:null, said:/say again the altitude/}]]);
  assert('an altitude that cannot be read is refused aloud, never assigned as another', bad13.length === 0, bad13.join('; '));
  bad13 = wrong13([
    ['altimeter 2992, descend and maintain 8000', {alt:8000, said:/altimeter two niner niner two.*8,000/}], ['descend and maintain 8000, altimeter 2992', {alt:8000, said:/altimeter two niner niner two/}],
    ['descend and maintain eight thousand altimeter three zero zero one', {alt:8000, said:/altimeter three zero zero one/}]]);
  assert('an altitude given with an altimeter is taken, in either order', bad13.length === 0, bad13.join('; '));
  bad13 = wrong13(['altimeter 3001', 'altimeter 30.01', 'altimeter 30 01', 'altimeter three zero zero one', 'altimeter three zero point zero one'].map(t => [t, {alt:null, said:/^altimeter three zero zero one$/}]));
  assert('an altimeter is read with or without its decimal point', bad13.length === 0, bad13.join('; '));
  bad13 = ['radar contact', 'radar contact, descend and maintain 8000', 'radar contact, fly heading 270'].filter(t => { const g = say13(t); return !g.acted || g.a.handed || /frequency/.test(g.said); });
  assert('radar contact is never read as a frequency change', bad13.length === 0 && say13('radar contact, descend and maintain 8000').alt === 8000 && /say again the frequency/.test(say13('radar contact, contact 199.999').said), bad13.join('; '));
  bad13 = [['turn 20 degrees left', -20, 'L'], ['turn left 20 degrees', -20, 'L'], ['turn twenty degrees right', 20, 'R'], ['turn right three zero degrees', 30, 'R'], ['descend and maintain 5000, turn 10 degrees left', -10, 'L']].filter(([t, d, side]) => {
    const g = say13(t); return g.hdg !== (Math.round(g.h0) + d + 360) % 360 || g.a.turn !== side || g.a.nav !== 'hdg' || !/^(.*, )?turn (left|right) .* degrees$/.test(g.said);
  }).map(r => r[0]);
  assert('a relative turn is flown from the present heading, either word order', bad13.length === 0 && say13('turn left heading 180').hdg === 180, bad13.join('; '));

  if (ARR13) {
    /* a strip per crossing: the first fixes 12 to 60 NM ahead, at an altitude the aircraft can reach */
    let met13 = 0, via13 = 0, tries13 = 0; const cross13 = [], leak13 = [], odd13 = [];
    for (let seed = 1; seed <= 12; seed++) for (const s of DR.generate(seed, 4, 'arrivals').strips) {
      for (const mode of ['via', 'assigned']) {
        const one = JSON.stringify(s), fresh = () => { FL.load({name:'x', strips:[Object.assign(JSON.parse(one), {ckdIn:true, spawnAt:''})], rate:0}); const A = FL.sim.ac[0]; A.onFreq = true; if (mode === 'assigned') FL.transmit(A.cs + ' descend and maintain ' + (Math.ceil(A.alt / 1000) * 1000 - 1000)); return A; };
        let A = fresh(); const before = JSON.stringify(A.track.pts), pt = A.track.pts.find(p => !p.field && p.cum - A.dist > 12 && p.cum - A.dist < 60);
        if (!pt) continue;
        const want = Math.floor((A.alt - 2500) / 1000) * 1000;
        if (want < 2000) continue;
        tries13++;
        const r = FL.transmit(A.cs + ' cross ' + pt.fix + ' at ' + want);
        if (!A.cross) { if (!/^unable to cross .*(too soon|published at or above)/.test(r.acks.join())) odd13.push(pt.fix + ': ' + r.acks.join()); continue; }
        if (r.acks.join() !== 'cross ' + pt.fix + ' at ' + want.toLocaleString('en-US')) odd13.push('read back ' + r.acks.join());
        let n = 0; while (A.dist < pt.cum && n++ < 3000) FL.step(1);
        const at = A.alt; for (let i = 0; i < 60; i++) FL.step(1);
        if (Math.abs(at - want) > 100 || Math.abs(A.alt - want) > 1 || A.cross) cross13.push(A.cs + ' ' + mode + ' ' + pt.fix + ' at ' + Math.round(at) + ' then ' + Math.round(A.alt) + ', wanted ' + want);
        else { met13++; if (mode === 'via') via13++; }
        A = fresh(); if (A.cross || JSON.stringify(A.track.pts) !== before) leak13.push(A.cs);
      }
    }
    assert('a crossing instruction is met at its fix', met13 > 10 && via13 > 0 && met13 - via13 > 0 && cross13.length === 0 && odd13.length === 0, met13 + ' met of ' + tries13 + '; ' + cross13.concat(odd13).slice(0, 4).join('; '));
    assert('loading the same strip again carries no crossing over, and the published track is untouched', leak13.length === 0, leak13.slice(0, 3).join());
    const refuse13 = [], s13 = DR.generate(3, 6, 'arrivals').strips.find(s => FL.track(s).pts.filter(p => !p.field).length > 2);
    for (const [label, pick, alt, re] of [
      ['behind', (A, p) => { A.dist = p[1].cum + 1; return p[0].fix; }, 5000, /already past it/],
      ['not on the track', () => 'QQQQQ', 5000, /not on the/],
      ['too soon', (A, p) => { A.dist = p[1].cum - 1; return p[1].fix; }, 1000, /too soon/],
      ['off the procedure', (A, p) => { FL.transmit(A.cs + ' fly heading 270'); return p[p.length - 1].fix; }, 5000, /not on a published procedure/]]) {
      FL.load({name:'x', strips:[Object.assign(JSON.parse(JSON.stringify(s13)), {ckdIn:true, spawnAt:'', alt:'12000'})], rate:0});
      const A = FL.sim.ac[0]; A.onFreq = true; FL.transmit(A.cs + ' descend and maintain 11000');
      const fix = pick(A, A.track.pts.filter(p => !p.field)), r = FL.transmit(A.cs + ' cross ' + fix + ' at ' + alt);
      if (A.cross || A.altAsg !== 11000 || !re.test(r.acks.join()) || !/^unable/.test(r.acks.join())) refuse13.push(label + ': ' + r.acks.join());
    }
    assert('a crossing that cannot be flown is refused, and the last clearance stands', refuse13.length === 0, refuse13.join('; '));
    const vague13 = [];
    for (const f of ['at or above 6000', 'at or below 6000', 'at 6000 or above', 'at or above 6000, descend and maintain 5000']) {
      FL.load({name:'x', strips:[Object.assign(JSON.parse(JSON.stringify(s13)), {ckdIn:true, spawnAt:'', alt:'12000'})], rate:0});
      const A = FL.sim.ac[0]; A.onFreq = true; const p = A.track.pts.filter(q => !q.field), r = FL.transmit(A.cs + ' cross ' + p[p.length - 1].fix + ' ' + f);
      if (A.cross || A.altAsg != null || !/^say again/.test(r.acks.join())) vague13.push(f + ': ' + r.acks.join());
    }
    assert('an at-or-above or at-or-below crossing is queried, not taken as at', vague13.length === 0, vague13.join('; '));

    /* the ladder, over many seeds: from the start point, floors behind and ahead and ceilings ahead */
    let n13 = 0; const under13 = [], sunk13 = [];
    for (let seed = 1; seed <= 40; seed++) for (const s of DR.generate(seed, 10, 'arrivals').strips) {
      const T = FL.track(s), d = T.total - parseFloat(s.dtg), alt = +s.alt; n13++;
      let floor = null, path = Infinity, low = null, at = 0;
      for (const p of T.pts) {
        if (p.cum > d + 0.06) { if (floor == null && p.lo != null) floor = p.lo; if (p.hi != null) path = Math.min(path, p.hi + FL.GRAD * (p.cum - d)); }
        else if (p.cum < d - 0.06) {
          if (low != null) low -= FL.GRAD * (p.cum - at);
          at = p.cum;
          if (p.lo != null) low = low == null ? p.lo : Math.max(low, p.lo);
          if (low != null && p.hi != null) low = Math.min(low, p.hi);
        }
      }
      if (low != null) low -= FL.GRAD * (d - at);
      const byFloor = floor != null && alt === Math.ceil(floor / 1000) * 1000;
      if ((floor != null && alt < floor) || (alt > path + 40 && !byFloor)) under13.push(seed + ' ' + s.cs + ' ' + alt);
      /* 240 is the generator's own gradient to a ceiling ahead: where that binds, the start sits just under it */
      let allow = Infinity; for (const p of T.pts) if (p.cum >= d - 0.06 && p.hi != null) allow = Math.min(allow, p.hi + 240 * (p.cum - d));
      if (low != null && alt < low - 40 && alt + 140 < allow) sunk13.push(seed + ' ' + s.cs + ' ' + alt + ' under ' + Math.round(low));
    }
    assert('no generated arrival starts below the next floor, or above the ceiling path unless that floor needs it', n13 > 300 && under13.length === 0, under13.length + ' of ' + n13 + ': ' + under13.slice(0, 3).join('; '));
    assert('no generated arrival starts lower than it could have descended from the last floor', sunk13.length === 0, sunk13.length + ' of ' + n13 + ': ' + sunk13.slice(0, 3).join('; '));
    /* issue #87: an arrival starts no faster than the limit it last passed, or than a limit just ahead it could not slow for */
    const fast13 = [];
    for (let seed = 1; seed <= 40; seed++) for (const s of DR.generate(seed, 10, 'arrivals').strips) {
      const T = FL.track(s), d = T.total - parseFloat(s.dtg), ias = +s.ias; let prev = null, next = null;
      for (const p of T.pts) { if (p.spd == null) continue; if (p.cum < d - 0.06) prev = p; else { next = p; break; } }
      if (prev && ias > prev.spd) fast13.push(seed + ' ' + s.cs + ' ' + ias + ' past ' + prev.fix + ' ' + prev.spd);
      else if (next && ias > next.spd && next.cum - d < (ias - next.spd) / FL.ACCEL * (ias * 1.25 / 3600)) fast13.push(seed + ' ' + s.cs + ' ' + ias + ' before ' + next.fix + ' ' + next.spd);
    }
    assert('no generated arrival starts faster than a published limit it has passed or cannot slow for', fast13.length === 0, fast13.length + ': ' + fast13.slice(0, 3).join('; '));
  }
  const over13 = []; let jets13 = 0;
  for (let seed = 1; seed <= 40; seed++) for (const s of DR.generate(seed, 10, 'both').strips) if (s.role === 'overflight') { over13.push(+s.alt); if (s.engine === 'jet') jets13++; }
  if (CEIL13 == null) {
    assert('with no ceiling in the contract, the panel says so and invents none', DR.ceiling() === null && /carries no airspace ceiling/.test(DR.panel()) && !/Overflights start under/.test(DR.panel()));
  } else {
    assert('every generated overflight starts under the ceiling this deck cites', DR.ceiling().ft === CEIL13 && jets13 > 5 && over13.every(a => a > 0 && a < CEIL13), DR.ceiling().ft + '; highest ' + Math.max.apply(null, over13));
    assert('the Generate panel prints the ceiling and its source', DR.panel().indexOf('Overflights start under ' + CEIL13.toLocaleString('en-US')) >= 0 && DR.ceiling().src.length > 10 && DR.panel().indexOf(ST11.esc(DR.ceiling().src)) >= 0);
  }

  console.log('\nSMOKE PASS: ' + checks + ' checks passed.');
} catch (e) {
  console.error('FAIL: threw —', e && e.stack ? e.stack : e);
  process.exit(1);
}
