# D-ATIS field survey — which of our fields have one, and what each one's flow line looks like

Pulled and verified **2026-09-04**, 1953Z–2052Z. **Read this before porting the M98 D-ATIS
parser to any other tool.** It answers two questions the port depends on and a third it did
not expect:

1. **Does the facility's field have a D-ATIS at all?** Six of the twenty-three surveyed on
   2026-09-04 do (KMSP counted alone, without M98's five satellites, none of which has one). The
   three ZID fields were added on 2026-10-20 and all three do, §10.
2. **Single or split broadcast?** **KMSP and, since the ZID decks, KCVG are the split ones we
   work**, two of only thirteen in the country.
3. **Does the field write its flow the way MSP does?** **No. Not one of them does**, and two
   of them do not carry a notice heading at all — which is the anchor the parse window uses.

The parser in `ZMP/M98 Training/m98-drill-deck.html` is **MSP-shaped**. It was built from the
MSP broadcast, corrected twice from live MSP pulls (issue #13), and every fixture in the M98
smoke test is MSP text. §5 below is what it actually does against each of the other five.

---

## 1. The pull recipe

```bash
curl -s https://atis.info/api/KMSP           # one field
curl -sL https://datis.clowd.io/api/all      # every D-ATIS field, one document
```

**`datis.clowd.io` 302-redirects to `atis.info`.** `curl` without `-L` reports the 302 and
returns nothing, which is what made it look dead on 2026-09-04; `curl -sL` and the browser's
`fetch()` both follow it and get the same bytes. **Consequence for the tool: M98's two
`DATIS_SOURCES` entries are not two sources.** They are one upstream behind two names, so the
fallback buys a retry and nothing more. That is worth knowing before anyone counts it as
redundancy. It is recorded here rather than changed, because whether a genuinely independent
second source exists is an open question.

`/api/all` returned **73 fields** nationwide, of which **13 are split** and 60 combined.

## 2. Which of our fields have one

Field lists are the ones the tools themselves carry, not a guess.

| Facility | Fields the tool works | Has a D-ATIS | Broadcast |
|---|---|---|---|
| **M98** | KMSP + ANE, FCM, MIC, STP, LVN | **KMSP** | **split** — arrival and departure, own letter each |
| **R90** | KOMA, KLNK, KOFF, KMLE, KCBF | **KOMA** only | single (combined) |
| **C90** | KORD, KMDW, KDPA, KPWK, KARR, KGYY, KLOT, KUGN | **KORD, KMDW** | single (combined), both |
| **AZO** | KAZO, KGRR, KMKG, KBTL, KBIV, KHLM | **none** | — |
| **S56** | KSLC | **KSLC** | single (combined) |
| **Big Sky** | KBOI, KBZN | **KBOI** only | single (combined) |
| **ZMP Center** | en route — no field of its own | n/a | — |

**Confirmed against both sources**; `atis.info` per field and `datis.clowd.io/api/all` as a
list. Every absence below was checked both ways and agreed: KLNK, KOFF, KMLE, KCBF, KDPA,
KPWK, KARR, KGYY, KLOT, KUGN, KAZO, KGRR, KMKG, KBTL, KBIV, KHLM, KBZN.

**"No D-ATIS" means no digital text feed, not no ATIS.** Most of those fields have a voice
ATIS; it simply is not published as text, so there is nothing to fetch and nothing to paste.
A D-ATIS box on the AZO tool would have no input on any of its six fields.

**The thirteen split fields nationwide**, for context on how unusual MSP is: KATL, KCLE, KCLT,
KCVG, KDEN, KDFW, KDTW, KMCO, KMIA, **KMSP**, KPHL, KPIT, KTPA. **M98's two-box arrival and
departure interface is the exception.** Every other tool surveyed here needs one box; CVG, added on
2026-10-20, is the second split field (§10).

## 3. What each field's flow line actually says

Verbatim from the 2026-09-04 pull. This is the part that decides the work.

**KMSP** — arrival INFO A 1953Z, departure INFO N 1953Z
```
VISUAL RWY 30L APCH IN USE, VISUAL RWY 30R APCH IN USE.
DEPARTING RWY 30L, RWY 30R.
```

**KOMA** — INFO I 2052Z
```
VISUAL APCH 14R, 14L, 18 IN USE.
```

**KORD** — INFO D 2051Z
```
ARR EXP VECTORS ILS RWY 27C APCH, VISUAL APCH RWY 27R, VISUAL APCH RWY 28C.
DEPS EXP RWYS 22L 28R FROM NOVEMBER 5 9750 FT AVL.
```

**KMDW** — INFO C 1953Z
```
RNAV Y RWY 22L APCH IN USE. LNDG AND DEPG RWYS 22.
```

**KSLC** — INFO C 1954Z
```
SIMULTANEOUS APPROACHES IN USE, ILS RY 16L RNAV Y RY 17 RNAV Z RY 16R OR VISUAL APCHS IN USE.
```

**KBOI** — INFO J 1953Z
```
RNAV RWY 28L APCHS IN USE. LNDG AND DEPG RWY 28L.
```

## 4. The grammar, field by field

| | runway keyword | approach phrase | departures | notice heading |
|---|---|---|---|---|
| KMSP | `RWY`, repeated per item | `<type> RWY <r> APCH IN USE`, one clause per runway | `DEPARTING RWY 30L, RWY 30R` | `NOTICE TO AIRMEN` |
| KOMA | **none** | `VISUAL APCH 14R, 14L, 18 IN USE` — runways sit *between* the type and the phrase | not stated | `NOTICE TO AIRMEN` |
| KORD | `RWY` / `RWYS` | `ARR EXP VECTORS ILS RWY 27C APCH, VISUAL APCH RWY 27R` — **no "IN USE" anywhere**; `APCH` falls both after and before the runway in the same sentence | `DEPS EXP RWYS 22L 28R` — **space separated**, lead is `DEPS EXP` | **none** |
| KMDW | `RWY` / `RWYS` | `RNAV Y RWY 22L APCH IN USE` | `LNDG AND DEPG RWYS 22` — landing and departing in one phrase, and a **bare `22`** | `NOTICE TO AIRMEN` |
| KSLC | **`RY`** | `SIMULTANEOUS APPROACHES IN USE, ILS RY 16L RNAV Y RY 17 RNAV Z RY 16R OR VISUAL APCHS IN USE` — space separated, types interleaved, `OR VISUAL` trailing | not stated | **none** |
| KBOI | `RWY`, and `RY` in the notices | `RNAV RWY 28L APCHS IN USE` | `LNDG AND DEPG RWY 28L` | `NOTICE TO AIRMEN` |

### The three findings that matter

**a. `RY` is a real spelling.** KSLC writes every runway `RY 16L`. KOMA and KBOI both use `RY`
in their notice sections. The M98 parser only knows `RWY` and `RUNWAY`, so **at SLC it finds
no runways at all.**

**b. Two fields have no notice heading.** KORD and KSLC run their closures straight on from
the flow with nothing between:

```
KORD:  ... DEPS EXP RWYS 22L 28R FROM NOVEMBER 5 9750 FT AVL. RWY 4L, 22R CLSD.
       RWY 28L GS OTS, RWY 9L IM OTS, RWY 9C IM OTS, ... (thirteen more)
KSLC:  ... OR VISUAL APCHS IN USE. TWY B CLSD BTN TWY, A7 AND TWY A10 ...
       RWY 17 ILS OTS, RY 16L PAPI OTS.
```

**`datisClean` cuts nothing at either field**, because there is no heading to cut on. So the
rule "read up to where the notices begin" — which is what makes the MSP parse safe — **has no
anchor at ORD or SLC**. A parser that took every runway keyword in the pre-notice text would
read `RWY 4L, 22R CLSD` and thirteen out-of-service runways at ORD **as runways in use**.
This is the single biggest obstacle to a straight port, and it is why the MSP parser's other
guard matters more than it looked: it anchors on the flow *phrase*, not on the notice
boundary. At ORD there is no flow phrase either (`no "IN USE"`), so both guards are gone at
once.

**c. `LNDG AND DEPG` is one phrase covering both.** KMDW and KBOI both write it. The M98 lead
`LAND(?:ING)?|LNDG` expects the runway keyword straight after `LNDG` and finds `AND` instead,
so **the phrase is missed entirely** at both fields. `DEPG` is not in the departure lead
either. KMDW's `RWYS 22` is additionally ambiguous — MDW has 22L and 22R, and the broadcast
names neither.

## 5. What the M98 parser does against each today

Run against the text in §3, unmodified.

| Field | Result |
|---|---|
| **KMSP** | correct — built for it, and corrected twice from live pulls |
| **KOMA** | **finds nothing.** No `RWY` keyword, so no runways; reports "could not read landing runways" |
| **KORD** | **finds nothing.** No `IN USE` phrase and no `DEPARTING`/`DEPTG` lead |
| **KMDW** | **partial.** Gets 22L from the approach clause; misses `LNDG AND DEPG RWYS 22` entirely |
| **KSLC** | **finds nothing.** `RY` is not a keyword it knows |
| **KBOI** | **partial.** Gets 28L from the approach clause; misses `LNDG AND DEPG RWY 28L` |

**It fails loudly rather than silently in every case** — `missed` carries "landing runways" and
the tool says so — which is the behaviour invariant 3 asks for and is the reason this is a
porting problem rather than a correctness incident. **On 2026-09-04 no tool other than M98 had a
D-ATIS reader.** Since then six decks carry a shared reader (§9) and the three ZID decks carry the
master (§10, `claude_DATIS_Block_Reference.md`); the table above is about M98's parser only.

## 6. What a port would have to settle first

Not decisions to take unilaterally; each one is an owner call.

- **AZO gets no D-ATIS box at all.** None of its six fields publishes one. Anything else would
  be a control with no possible input.
- **ZMP Center has no field.** Whether an en route tool wants MSP's broadcast as context is a
  design question, not a port.
- **Every non-MSP tool needs one box, not two.** The split arrival/departure interface is
  MSP-specific.
- **C90 works two D-ATIS fields at once** — ORD and MDW, with different letters and different
  grammar. That is a shape no existing tool has.
- **A configuration cannot be named where no cited configuration table exists.** `parseDatis`
  sets a configuration by matching the runway set against `CONFIGS`, and `CONFIGS` at M98 is
  cited to MSP-M98 LOA 7.i and SOP 7-1 / LOA 11. R90, C90, S56 and Big Sky have no equivalent
  table in their reference sets. Under invariant 1 the port therefore reads **weather,
  information letter and runways in use** at those fields and **must not name a
  configuration** until a cited table exists. That is a smaller feature than M98's, and saying
  so is the honest version.
- **ORD and SLC need a parse boundary that is not the notice heading**, because they have
  none. Anchoring on the flow phrase is what MSP relies on, and ORD does not have one of those
  either.

## 7. The observation, for a field with no D-ATIS

Added 2026-09-04, after the survey above. Seventeen of our fields publish no D-ATIS, and the
weather still matters at every one of them, so the reader fetches an observation there instead.

**`aviationweather.gov` cannot be fetched from a browser.** It serves the METAR for every one
of these fields and is the right place to *read* one, but it sends **no
`access-control-allow-origin` header** on any endpoint, so the request is refused from every
origin. Tested three ways on 2026-09-04 and it fails all three: `curl -D -` shows no CORS
header on either `/api/data/metar` or `/cgi-bin/data/metar.php`, and a real `fetch()` from a
served page returns *"blocked by CORS policy"* for both. The same host was tried from M98 on
2026-09-01 and did not answer.

**`api.weather.gov` is the same National Weather Service data and does send the header**, so
that is what the button calls: `https://api.weather.gov/stations/<ID>/observations/latest`.

| | |
|---|---|
| Fields returning a verbatim `rawMessage` | KOFF, KMLE, KCBF, KGYY, KLOT |
| Fields with `rawMessage` **empty** but the structured observation complete | KLNK, KDPA, KPWK, KARR, KUGN, KAZO, KGRR, KMKG, KBTL, KBIV, KBZN |
| Fields with **no reporting station** (404) | **KHLM** — Park Township |

Where `rawMessage` is populated it is used unchanged. Where it is empty the line is **rebuilt**
from the structured observation, and **the rebuilt line is put in the paste box rather than
parsed behind your back** — it is the same text you would have pasted, so it can be compared
against the field's real METAR.

**The conversions were validated against ground truth**, using the stations that return *both*
forms. Rebuilding those from structured data and comparing to their own `rawMessage`:

```
KLOT  raw    KLOT 042050Z 20007KT 10SM CLR 34/26 A2991
      built  KLOT 042050Z 20007KT 10SM CLR 34/26 A2991      identical
KOFF  raw    KOFF 042055Z 19009KT 10SM FEW120 BKN250 36/23 A2985 RMK AO2A SLP098 ...
      built  KOFF 042055Z 19009KT 10SM FEW120 BKN250 36/23 A2985
KCBF  raw    KCBF 042055Z AUTO 21009KT 9SM CLR 35/23 A2986 RMK AO2
      built  KCBF 042055Z 21009KT 9SM CLR 35/23 A2986
```

Digit for digit on wind, visibility, cloud layers, temperature, dewpoint and altimeter; the
only differences are the `AUTO` and `RMK` groups, which the parser ignores. **A null reading is
omitted rather than guessed** — KGYY's wind is null in the structured feed, so the rebuilt line
carries no wind group and the reader reports it as unread. That is the intended behaviour.

**This is still ONE network call per tool**, and it stays optional by construction. The button
asks the source that fits the field — the D-ATIS feed where the field publishes one, the
observation otherwise — so it is one call with a source that follows the field rather than a
second network dependency. It is never on a path the tool needs, every failure hands straight
to the paste box, and the parser it feeds is the same one paste uses.

> **Disputed since.** That paragraph is the 2026-09-04 reasoning. Root `CLAUDE.md` invariant 6 now
> names *a METAR fallback* as a second call and forbids it, and six decks carry this one. Which of the
> two gives way is an open owner decision, issue #72.

## 8. Fixtures

The raw pulls behind §3 were taken with the recipe in §1 at the times stated. **Take fixture
text from a live pull, never from a document and never composed by hand** — both rounds of
issue #13 were failures in text nobody had looked at yet, and neither was reachable by reading
the parser. The M98 lesson generalises: this parser's failure mode is a confident wrong
answer, so live text is the only trustworthy test material.

---

## 9. The closures pass — reading the half the flow reader throws away

Added 2026-09-21, issue #18. **Verified against a live nationwide pull: 89 broadcasts across 76
fields, `datis.clowd.io/api/all`, 0851–0854Z, by the recipe in §1.** That pull is the evidence
for every claim in this section, and re-running it is how to re-check them.

### What it does, and what it deliberately does not

The parse window in §4 is unchanged and stays the whole rule for the flow: **nothing past the
notice heading may ever become a runway in use.** What changed is that the text the cut discards
is now read **a second time, on its own, as closures**, and shown.

Two places carry closure text and both are read:

- **everything past the notice heading**, which the cut removes;
- **the not-in-use sentences inside the body.** KORD and KSLC publish no heading at all (§4b),
  so at those two fields the body is the only copy. These are the same sentences the flow
  reader already drops on `NOT_IN_USE`.

**The pass is read-only.** It writes `closed`, `ots`, `notices` and `clash`, and never touches
`land`, `dep`, `apch` or `cfg`. The guard both rounds of issue #13 bought stands exactly where
it was — asserted in all three smoke tests.

### A named item out of service is not a closed runway

This is the distinction the whole pass exists to hold, and getting it wrong in either direction
misbriefs the trainee. On 2026-09-21 MSP carried both in the same notice section:

```
RWYS 4, 22 CLSD, RWYS 17, 35 CLSD.          four runways shut
RWYS 12R AND 12L INNER MARKER OTS.          two inner markers out on the two
                                            runways that were landing traffic
```

The **item name** is the only thing separating them. It sits on either side of the runway
depending on the field — OMA writes `ILS RWY 32R GS OTS` with half of it each way — so both
sides are read and joined, and **the trailing half decides**: when it names something, an
unreadable lead is only a lead-in and is dropped; when it names nothing, the lead is the only
place an item could be, so an unreadable one there means nothing is claimed.

### The refusal is the safety property

A label counts as an item **only if every word of it is in the equipment vocabulary**, which was
built from the pull rather than guessed at. Anything else is a sentence the pass cannot read,
and it claims nothing and shows the sentence instead.

Against the 2026-09-21 pull that refused **19 sentences out of roughly 180**, and the ones it
refused are the ones worth refusing:

| Field | Sentence | What reading it would have claimed |
|---|---|---|
| KATL | `DME PORTION OF ILS RWY 9L OTS` | **runway 9L closed.** It is open; an ILS DME is out |
| KDEN | `RWY 1 6 LEFT 3 4 RIGHT CLOSED` | runways 1 and 6 closed, from a spelled-out 16L/34R |
| KHOU | `TWY J BTWN RWY 4 AND TWY K CLSD` | runway 4 closed, from a taxiway notice |
| KCLT | `RUNWAY 1R, 1L, AND 19R OUTER MARKER OUT OF SERVICE` | the marker out on 1R and 1L only, losing 19R |

**The ATL case was a live false positive found by this pull**, not a hypothetical: an earlier
draft reported 9L closed. `LEFT` and `RIGHT` are kept out of the vocabulary on purpose, for the
DEN case exactly.

The cost of refusing is a closure that is not reported — which is what every field did before
this pass existed — and never a closure reported wrongly. **The verbatim notice text is shown
either way**, under *"not read as the flow"*, so nothing is lost twice.

### Two spellings the closures pass reads and the flow reader does not

- **A runway pair written with a slash** — `RWY 11/29 CLSD` at EWR, `RWY 7L/25R CLSD` at PHX,
  `RY 10/28 CL LIGHTS OTS` at ALB. The flow reader's `RWY_RUN` is deliberately **not** widened
  for this: a slash never appears in a runways-in-use line, and the pattern that decides the
  configuration is not the place to absorb a notice-section spelling.
- **`OUT OF SERVICE` written out in full**, which ABQ and MSY both do alongside `OTS`.

### What it reads at our six fields, on the 2026-09-21 pull

| Field | Closed | Out of service |
|---|---|---|
| **KMSP** | 4, 22, 17, 35 | inner marker on 12R and 12L |
| **KOMA** | none | ILS on 32L; ILS GS on 32R; midpoint RVR on 32R; PAPI on 32L and 32R |
| **KORD** | 4L, 22R, 4R, 22L, 9L, 27R, 9R, 27L, 10R, 28L | inner marker on twelve runways; ALS on 27C |
| **KMDW** | 31L, 13R, 4L, 22R | none |
| **KSLC** | 16L | ILS on 17; LDA DME on 35 |
| **KBOI** | 10L | VASI on 10R |

Both no-heading fields — ORD and SLC — read correctly, which is the case §4b said was the single
biggest obstacle to a straight port.

### The contradiction is stated, not resolved

A runway advertised in use **and** named as closed in the same broadcast sets `clash`, and the
reader says so in amber rather than picking a side. It is usually a broadcast that has not
caught up with itself, and which half is stale is the trainee's to check. On the 2026-09-21
pull no field in the repository produced one.

### Where the code lives

**Two implementations, because there have always been two parsers.**

- `ZMP/M98 Training/m98-drill-deck.html` — `datisNotices`, `datisClosures`, `datisItemName`.
  MSP-shaped, and it reads the **notice section only**: MSP carries the heading on every
  broadcast, checked in the 2026-09-04 survey and again on 2026-09-21.
- The shared reader carried by the other six decks — `wxNotices`, `wxClosures`, `wxItemName`.
  Reads the heading **and** the body, for ORD and SLC.

**All six copies of the shared reader are byte-identical**, checked with `diff`. They had drifted:
the four ZAU and ZLC copies were one revision behind the 2026-09-21 `APCH_LIST` fix that landed
in R90 and ZMP, and were brought up in the same pass. Re-check before assuming it.

### Still true, and still not fixed by this

**Issue #62** (#58 was folded into it on 2026-10-28). KOMA writes two bare-list approach clauses in one sentence and the bare-list
branch reads only the first, so Omaha landing 36, 32L and 32R reads as 36. That is a flow bug,
not a closures bug, and the R90 smoke test asserts the wrong behaviour deliberately so the day
it is fixed the line fails and gets updated with it.

## 10. The ZID fields — pulled 2026-10-20

Pulled with the recipe in section 1 (`curl -sL https://datis.clowd.io/api/all`, 89 broadcasts), 0952Z–0959Z. **Which ZID-area fields publish a D-ATIS:** **KIND** (one combined record), **KSDF** (one combined record), **KCVG** (**split**: an arrival record, code C, and a departure record, code P) — and KCMH and KCLE, which no ZID deck works. **No other field the three ZID decks work has one** (none of the underlying towers, none of the satellites). Each ZID deck therefore reads one field. The broadcasts were:

```
KIND  IND ATIS INFO U 0954Z. 00000KT 10SM BKN230 07/04 A3036 (THREE ZERO THREE SIX). PARL ILS RWY 23R AND 23L APPROACHES IN USE. CROSS RUNWAY OPERATIONS MAY BE IN EFFECT. NOTICE TO AIRMEN. ILS RWY 5L IM 5R IM OTS. ...ADVS YOU HAVE INFO U.

KSDF  SDF ATIS INFO G 0956Z. 00000KT 10SM SCT200 09/06 A3034 (THREE ZERO THREE FOUR) RMK AO2 SLP273 T00890061. VISUAL APCH RWY 17L AND 17R. SIMUL APCHS IN USE. NSE SENSI RWY 17R ARRS AVBL ONLY FOR OPR NCT. SIMUL DEPARTURES IN USE. NOTICE TO AIRMEN. TWY K CLSD, ... TWY D BTWN APCH END RWY 17L AND TWY D7 CLSD. ... ...ADVS YOU HAVE INFO G.   (taxiway notices elided here; verbatim in each deck's smoke test)

KCVG  CVG ARR INFO C 0952Z. VRB03KT 10SM FEW250 08/04 A3034 ... SIMUL APPROACHES IN USE. EXPECT ILS APPROACH TO RWY 36R. ALL AIRCRAFT SHALL READBACK RUNWAY HOLD SHORT INSTRUCTION. NOTICE TO AIRMEN. RWY 36R IM OTS. RWY 18C/36C CLSD, RWY 18C ILS OTS, ALS OTS, PAPI OTS, RWY 36C ILS OTS, ALS OTS, PAPI OTS. ... ...ADVS YOU HAVE INFO C.
      CVG DEP INFO P 0952Z. ... DEPG RWY 27. ALL AIRCRAFT SHALL READBACK RUNWAY HOLD SHORT INSTRUCTION. NOTICE TO AIRMEN. RWY 18C/36C CLSD. ... ...ADVS YOU HAVE INFO P.
```

**What each field's flow line says, and what the shared reader did with it:**

| Field | Flow line | Shared reader | Settled by |
|---|---|---|---|
| KIND | `PARL ILS RWY 23R AND 23L APPROACHES IN USE.` landing only; **no departure runways stated** | reads 23R, 23L | the landing runways alone; none is assumed for departures |
| KSDF | `VISUAL APCH RWY 17L AND 17R.` then `SIMUL APCHS IN USE.` in the next sentence; `SIMUL DEPARTURES IN USE` names no runway | **reads nothing** | the `APCH RWY` grammar in the master (`claude_DATIS_Block_Reference.md` section 2) |
| KCVG arrival | `EXPECT ILS APPROACH TO RWY 36R.` | **reads nothing** | the `EXPECT ... APPROACH TO RWY` grammar in the master |
| KCVG departure | `DEPG RWY 27.` | reads 27 | the shared reader |

**Both failures were safe** (no runway read, and the reader says so) and both would have meant a CVG or SDF broadcast could never set the flow. The vATIS presets the decks carry write the same lines (`EXPECT ILS APPROACH TO RWY 36R, RWY 36C.`; `ILS APCH RWY 17L AND ^17R. SIMUL APCHS IN USE.`), and **the vATIS profile marks a spoken runway with a leading caret**, which the master removes.

**KCVG's arrival half alone fits three of the deck's eight configurations** (Northwest, North and 36R Only all land 36R) and the departure half is what settles it: landing 36R with departing 27 is Northwest. The master names the three and applies nothing when only the arrival half is pasted.

**The closures read as expected:** KCVG's `RWY 18C/36C CLSD` reads as closed, its ILS, ALS and PAPI items as out of service, and none reaches the flow; KIND's `ILS RWY 5L IM 5R IM OTS` is shown verbatim and read as no item, because two inner-marker items share one sentence and the reader refuses what it cannot account for.

Both additions are in `datis-block.html` and **have not been made in the shared reader the other decks carry**; see root `claude_DATIS_Block_Reference.md` section 2.
