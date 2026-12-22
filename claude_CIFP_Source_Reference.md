# CIFP — the FAA's coded SID and STAR data, and what it can and cannot close

Pulled and verified **2026-09-05**, cycle **260903**. Written in answer to issue #7 — *"look
into IFP data to get SID and STAR data to help build facilities and cut down on time spent
plotting SIDs and STARs"* — which names #1 through #5.

**Short answer: yes, and it is better than expected for STARs, patchy for SIDs, and useless
for the AZO fields.** It also disagrees with our own owner-verified M98 data on one crossing
altitude, which is recorded in §6 and **not resolved here**.

---

## 1. Not the page in the issue

`faa.gov/air_traffic/flight_info/aeronav/procedures/` is the **IFP development** area —
inventory summaries, initiation forms, amendment reports. It is about procedures being
*written*, not the coded data.

The data is one level over, under digital products:

```bash
# the landing page, which names the current 28-day cycle
curl -sL https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/cifp/download/

# the file itself — 9 MB zip, no authentication, no key, no scraping
curl -sL -o CIFP_260903.zip https://aeronav.faa.gov/Upload_313-d/cifp/CIFP_260903.zip
```

**Updated every 28 days** and the URL carries the cycle date, so the recipe is
`CIFP_<YYMMDD>.zip` with the cycle start. Cycle 260903 was current on 2026-09-05 and 261001
was already announced on the page. **A 404 means the cycle rolled**, not that the path is
wrong — read the current one off the download page rather than guessing forward.

Unzipping needs PowerShell's `Expand-Archive`; there is no `unzip` on this machine.

```
CIFP_260903.zip
├── FAACIFP18                  50.7 MB   the data — ARINC 424, 396,816 fixed-width records
├── IN_CIFP.txt                 0.2 MB   MANIFEST: every airport/procedure that IS coded
├── Not_In_CIFP_2609.xlsx                what is excluded
├── CIFP Readme 2609.pdf
├── CIFP ATS and Enroute Coverage.pdf
└── FAA CIFP Disclaimer.pdf
```

**Read `IN_CIFP.txt` first.** It is a tab-separated manifest — `Arpt_ICAO / Procedure Type /
Procedure Ident` — and it answers "does this field have a coded STAR" in one line of `awk`
without touching the 50 MB file. It is the CIFP equivalent of writing the source index first
(root `CLAUDE.md` §6).

## 2. What a record carries

Fixed-width ARINC 424. A STAR record, verbatim, with the fields that matter:

```
SUSAP KMSPK3ENITZR46RW12R 030ELLKOK3PC0E       TF                                 + 10000          250
        ^    ^ ^     ^ ^      ^    ^            ^                                 ^ ^              ^
        |    | |     | |      |    |            |                                 | |              speed limit
        |    | |     | |      |    |            |                                 | altitude
        |    | |     | |      |    |            |                                 altitude descriptor (+ = at or above)
        |    | |     | |      |    |            path terminator (IF/TF/FM/…)
        |    | |     | |      |    fix section/subsection — PC terminal, EA en route
        |    | |     | |      fix identifier
        |    | |     | sequence number
        |    | |     transition identifier — RW12R, RW12L, RW04, or blank for the common route
        |    | procedure identifier + route type
        |    subsection: D = SID, E = STAR, F = approach
        airport
```

So one line gives **procedure · transition · sequence · fix · path terminator · altitude with
its at/at-or-above/at-or-below descriptor · speed limit** — which is exactly the shape of
M98's `LADDER`, including the per-runway transitions that `TABLE2` selects between.

**Fix coordinates are in the same file**, as terminal waypoints (`PC`) and en route waypoints
(`EA`), in DDMMSSss:

```
SUSAP KMSPK3CSAVVG K30    W     N44413009W093130985     →  N44°41'30.09"  W093°13'09.85"
```

That is everything a ladder needs. Nothing has to be traced off a chart.

## 3. Coverage, per field we actually work

Counted from `IN_CIFP.txt`, cycle 260903.

| Field | SIDs | STARs | Approaches | Facility / issue |
|---|---|---|---|---|
| KMSP | **12** | **8** | 26 | M98 — this cycle's SID set was retired on 2026-10-29, see §3.2 |
| KOMA | 0 | **5** | 24 | R90 — #5 |
| KLNK | 0 | 0 | 10 | R90 — #5 |
| KORD | **0** | **11** | 50 | C90 — #1 |
| KMDW | 0 | **3** | 16 | C90 — #1 |
| KAZO | 0 | 0 | 6 | AZO — #4 |
| KGRR | 0 | 0 | 13 | AZO |
| KMKG | 0 | 0 | 8 | AZO |
| KBTL | 0 | 0 | 5 | AZO |
| KSLC | **8** | **11** | 22 | S56 — #3 |
| KBOI | **2** | **5** | 16 | Big Sky — #4 |
| KBZN | **5** | **5** | 9 | Big Sky — #4 |
| KMKE | **2** | **1** | 19 | MKE — #2 |

The named STARs it would hand us:

```
KORD   BENKY6 ERNNY8 ESSPO5 FYTTE7 JVL1 MADII7 SHAIN2 TRTLL6 VEECK5 WATSN4 WYNDE3
KSLC   BEARR5 BVL2 CARTR1 JAMMN5 JAZZZ1 LHO5 PITTT2 QWENN7 SKEES6 SPANE8 YUTES2
KBOI   BEWTE4 KOURT4 KYAAN4 SADYL4 SPUUD4
KBZN   BGMAN1 EATZZ1 LOSST1 POWDA2 SUBKY1
KOMA   AANDY2 HOWRY3 LANTK2 MARWI4 TIMMO1
```

**Three things to take from that table.**

- **STARs are well covered where a field has them**, and that is the expensive half to plot.
  #1, #3, #4 and #5 all get their arrival data.
- **SIDs are patchy and ORD has none at all.** KMSP, KSLC and KBZN do well; KORD, KMDW, KOMA
  and KLNK get nothing. **Do not read a zero as "this field has no SIDs"** — read it as "CIFP
  does not code them at this field", which is a different statement and leaves the chart as
  the only source.
- **AZO gets nothing but approaches.** None of KAZO, KGRR, KMKG or KBTL has a coded SID or
  STAR. #4's AZO half is not closed by this at all, and that is a property of the fields
  rather than of the dataset.

### 3.1 A radar-vectored departure is NOT automatically outside CIFP — corrected 2026-09-07

**This file used to say a conventional or radar-vector departure "is not in" CIFP. That is
wrong, and the owner's question is what caught it.**

ARINC 424 has a route type for exactly that procedure — **`T`, Vector SID**, in the route-type
column (character 20 of a section-D record). Re-pulled and counted across all twenty-two fields
this repository works, cycle 260903:

| Field | Vector SID coded | Carried by |
|---|---|---|
| **KSLC** | **SLC4** — every runway transition is a `CA` leg then a `VM` leg and nothing else | S56 ✓ |
| **KBOI** | **BOI3** — same shape, vectors only | Big Sky ✓ |
| every other field | **none** | — |

So the category is expressible and CIFP does use it. **What is true at ORD and Midway is
narrower and worse: CIFP codes no SID of any type there at all** — not a vector one, not an
RNAV one, nothing. KMKE has two SIDs and neither is a Vector SID. KMSP has twelve and none is.

**Re-checked across the whole file, cycle 261001 (2026-10-27).** Not just our fields: every section-D record
with route type `T` in the cycle, 66 procedures nationwide. The ones inside the four ARTCCs this repository
covers are **KSLC SLC4** and **KBOI BOI3** (both carried and now flown by the player as a stand-in line to a
charted fix, `claude_Fly_Block_Reference.md`), **KDSM DSM2** (Des Moines, ZMP — no deck works the field) and
**KDAY DAY9** (Dayton, ZID — none of IND, SDF or CVG works it). Nothing at any field the other decks work:
checked and empty at KMSP, KANE, KFCM, KSTP, KRST, KMIC, KOMA, KORD, KMDW, KDPA, KPWK, KIND, KSDF, KCVG and
the AZO fields. **MSP9 is not in the cycle**, and no `ORD9` exists in it. The 66 are decoded, not guessed:
`tools/cifp/gen.pl` marks them `vector:true`, and carries their coded course as `crs`.

**The honest sentence, and the one that replaced the old claim everywhere it appeared:** CIFP
*can* express a radar-vectored departure and does at Salt Lake City and Boise; where a field
shows zero it is a gap **at that field**, not a category the dataset cannot carry. Those fields
plainly do run radar-vector departures; the chart is the only source for them.

### 3.2 M98 carried nine of the twelve MSP SIDs of cycle 260903, and the three it lacked were the Runway 17 set

> **History since 2026-10-29.** This section describes the SID set that cycle 261029 replaced. The deck
> now carries the 261029 set, decoded from CIFP (issue #61, `ZMP/M98 Training/claude_MSP_SID_Reference.md`),
> and the AANAH row it calls open was settled and applied on 2026-10-26 (issue #22). The owner's rule
> about published-but-never-assigned departures is the part that still applies.

`IN_CIFP.txt` lists twelve SIDs at KMSP. The M98 deck's `DEPS` carries nine — COULT, KBREW,
LEINY, ORSKY, RST, SCHEP, SMERF, WLSTN, ZMBRO. Missing: **HSTIN6, MEDOW5, SLAYR4**, and
**every one of them has `RW17` as its only runway transition.**

That is a scope, not an oversight: `claude_MSP_SID_Reference.md` says in terms *"all nine
turbojet SIDs captured"*, and M98's `DEPS` are LOA-truncated join points inside 60 NM rather
than published ladders. **M98 has never had a CIFP pull** — issue #7 named #1 through #5, which
are C90, S56, Big Sky and R90, and not M98.

Decoded from cycle 260903:

```
HSTIN6   RW17    [VI leg] BDOGG MNDEE PRAMN HITTL NANCZ HSTIN
         DABOY   HSTIN YUPER DABOY
         ZZEEE   HSTIN BBERD ZZEEE
MEDOW5   RW17    HUSHH [VM leg]
SLAYR4   RW17    [VI leg] BDOGG CLIKR KEYPR MCONL SLAYR
         TEYOU   SLAYR TTOSS TEYOU
```

**MEDOW5 is a vectored departure in everything but its route type** — one fix and then a `VM`
leg — but it is coded as a common route, not as route type `T`, so it does not appear in the
Vector SID table above. Worth knowing before anyone concludes MSP has no vectored departure
coded.

**And the three must not be added at all — settled by the owner, 2026-09-07:**

> *"HSTIN, MEDOW and SLAYR from MSP are technically valid for the airport but they are never
> assigned, or auto-corrected when the aircraft files a flight plan."*

So they never reach a controller. **This changes what §3.2 originally recommended.** Nine
against twelve is not a gap to close; it is the assignable set against the published set, and
the deck is already right. **A drill offering one would be teaching a clearance the trainee
will never give and the system would reject — worse than a missing procedure, because it looks
correct.** Recorded at the point of use in `ZMP/M98 Training/claude_MSP_SID_Reference.md` and
in a comment on the deck's own `DEPS`, so the next session that diffs against the coded source
reads it as the expected result rather than a finding.

**An M98 CIFP pull is still worth doing, for a different reason.** Not to add procedures — to
back the nine assignable ones with their published ladders, crossing restrictions and speeds,
the way #1 through #5 were done, and to settle the AANAH row still open on #22. `DEPS` today
carries join points truncated at the LOA's 60 NM limit and no crossing restrictions. **When
that pull happens, the three stay out of the assignable list**, and whatever carries them is
labelled published-but-never-assigned rather than merged into `DEPS`. One table, one
provenance — root `CLAUDE.md` §11.

## 4. What this does not give

- **No airspace or sector boundaries.** CIFP is procedures. The geometry blocker of root
  `CLAUDE.md` §7 is untouched — this is not a second route to a DDA polygon or an R90 sector.
- **No facility procedure.** Nothing here says which transition ZMP assigns in a given
  configuration; that is LOA Table 2, and CIFP has no equivalent. It gives every published
  transition and stays silent on which one gets used.
- **No handoff IDs, frequencies or positions.**
- **Revision names are the coded ident, not the spoken one** — `NITZR4`, not "NITZR FOUR".
  The tool deliberately carries no revision name for the six mainline RNAV STARs (M98
  `CLAUDE.md`, *Flight rules and radar service*); CIFP would let that change, but it is a
  separate decision.

## 5. Validation against the one facility we can check

M98's ladders are owner-verified against the current AIRAC plates, so they are the control.
CIFP's `NITZR4` RW12R transition against `claude_MSP_STAR_Reference.md`:

| Fix | Reference | CIFP | |
|---|---|---|---|
| NITZR | ≥11,000 / 280 | `+ 11000` / 280 | match |
| WRSAW | ≥11,000 / 280 | `+ 11000` / 280 | match |
| DAHRL | no crossing | no crossing | match |
| GDNEE | no crossing | no crossing | match |
| **ELLKO** | **≥10,000 / 250** | **`+ 11000` / 250** | **CONFLICT** |
| SAVVG | 10,000 | `10000` | match |
| GREAK | 8,000 / 230 | `08000` / 230 | match |
| TIETN | 8,000 / 230 | `08000` / 230 | match |

RW12L matches on every fix including the CMMOE/FSCOT tail. The BLUEM ladder matches on every
fix, ELLKO included.

**Seven of eight fixes agree exactly, on a ladder verified independently against the plates.**
That is a strong result for the dataset and the reason to trust it at the facilities we cannot
check.

## 6. The conflict, named here and since resolved

> **Resolved 2026-09-06 in favour of CIFP.** `claude_MSP_STAR_Reference.md` carries ELLKO at or above
> 11,000 off NITZR and 10,000 off BLUEM, and the deck's NITZR ladders match. The text below is the finding
> as it was first written.

**On the NITZR STAR, CIFP crosses ELLKO at or above 11,000. Our reference and the tool say
10,000.**

```
SUSAP KMSPK3EBLUEM56RW12R 020ELLKOK3PC0E   TF   + 10000   250      BLUEM  — agrees with us
SUSAP KMSPK3ENITZR46RW12R 030ELLKOK3PC0E   TF   + 11000   250      NITZR  — disagrees
```

`m98-drill-deck.html` carries `{f:'ELLKO', … aa:10000, spd:250}` in **both** `nitzr12R` and
`bluem12R`.

**Why this is worth attention rather than a shrug.** `claude_MSP_STAR_Reference.md` states
that shared fixes carry the same restriction on every STAR that feeds them, *"the one
exception is SAVVG"* — and it captures SAVVG correctly, 9,000 off BLUEM and 10,000 off NITZR.
CIFP says **ELLKO is a second exception of exactly the same kind**, 10,000 off BLUEM and
11,000 off NITZR, and the reference has it flattened to 10,000 on both. The rule the reference
wrote down is right; it looks like it was applied one fix too narrowly.

**Not changed here.** Root `CLAUDE.md` §6: conflicts are named, not resolved. This is
owner-verified data against the FAA's own coded source, and which one the tool should fly is
the owner's call. If the plate says 11,000 on NITZR, `nitzr12R` needs the correction and the
reference needs the second exception written in.

**It also makes the case for the whole exercise.** This is a 1,000 ft error on a crossing
restriction in the only facility that has been flown, sitting in a tool that grades descend-via
planning against it — found by a machine comparison in about a minute, on data that had already
been checked by hand.

## 7. Licence

US Government work, public domain, and the FAA publishes it for exactly this use. The zip
carries `FAA CIFP Disclaimer.pdf` — read it before shipping anything derived from the data,
and carry the cycle number wherever a value from it lands, the way every other source in this
repo carries its document and paragraph.

**The cycle is the citation.** A CIFP-derived number is true for 28 days by construction, so
"CIFP 260903" is the reference, not "CIFP".

---

## 8. The decoder, and the four faults it exists to avoid

**`tools/cifp/` holds the decoder the Tier 0 references and deck data were regenerated with on
2026-10-20.** Until then no decoder was kept: a fault found while regenerating S56 on
2026-09-06 stayed in the other files because there was nothing to re-run. It is Perl because
that was the scripting language on the owner's machine when it was written; it is a maintenance
script for the reference files and not a deliverable, so root `CLAUDE.md` invariant 6 does not
apply to it.

```
Cifp.pm      the fixed-column reader (load_cifp) and the fix resolver
gen.pl       <FAACIFP18> <cycle> <C90|AZO|S56|BIGSKY|R90|IND|SDF|CVG> [airports|idtable|deck|rwys|rwybrg]
assemble.sh  <FAC> <cycle> [workdir]   keep the preamble, regenerate the rest, in a candidate file
verify.pl    <FAACIFP18> <IN_CIFP.txt rows> <airports...>   decoded set against the manifest;
             exit 1 on a mismatch or an unresolved fix, 2 when it compared nothing
rwy.pl       <FAACIFP18> <airports...>   the runway and localizer records, readable
```

`gen.pl ... deck` prints the `PFIX`, `STARS` and `SIDS` literals in the shape the C90 and Big Sky
procedures blocks carry; splice them over the existing literals, diff, and the diff is the
change. `assemble.sh` never writes into the tree: it leaves a candidate in `<workdir>/out/`.

`gen.pl ... rwys` prints `RWYS`, every runway the cycle codes at each of the facility's fields (`G`
records, `RW` dropped, numeric order), with `null` for a field CIFP does not carry. S56, Big Sky
and R90 keep it beside `PFIX` and their strip contracts read it (issue #75). C90 and AZO hold the
same lists as `runwaysCifp` in block 1. `R90` is in the table for `deck` and `rwys` only:
`assemble.sh` does not rebuild its reference. Its deck was pulled for KOMA and KLNK alone, so
`deck` there also writes the five STARs CIFP 260903 codes at KOFF.

**`IND`, `SDF` and `CVG` are in the table for `deck` only, since 2026-12-21** (issue #65). Each field list
is the deck's own `FAC.fields`, in its order. Their `deck` output is in the layout those procedures
blocks carry: one fix per line, and each procedure as one line of JSON with sorted keys. It also writes
the airport reference point of every field with a coded STAR or SID into `PFIX`, to six decimals,
because the decks read a field's position from there. At 261001 it reproduces all three decks'
`STARS` and `SIDS` line for line. `PFIX` matches except for **12 coordinates**: 3 at IND, 3 at SDF and
6 at CVG. Each is an exact tie in the fifth decimal (ARCAB's longitude is 85°17'41.73", which is
85.294925°). The generator that built those decks summed degrees + (minutes + seconds/60)/60, while
this decoder sums degrees + minutes/60 + seconds/3600, so the binary result rounds the other way. That
is about a metre. The decoder keeps its own order, because that order reproduces the ZLC, ZAU and R90
decks; the roll moves those 12 to it. `assemble.sh` does not rebuild the ZID references. Their field
tables (`FAC.fields`, with runway bearing, length, width, displaced threshold and ILS) are also
CIFP-derived, and no kept script writes them.

`gen.pl ... rwybrg` prints `RWYBRG`: each runway's magnetic bearing and the field's magnetic
variation (east positive), for a rule stated as a wind component on a runway. A runway CIFP codes
with a true bearing goes under `brgTrue`. Big Sky carries it for Bozeman's runway selection (issue #90).

### Record offsets (1-based columns, ARINC 424-18 as the FAA writes it)

| record | columns |
|---|---|
| any airport-section (`SUSAP`) record | airport 7-10, region 11-12, subsection 13: `A` airport, `G` runway, `I` localizer, `C` terminal waypoint, `N` terminal NDB, `D` SID, `E` STAR, `F` approach |
| `D` / `E` / `F` procedure leg | ident 14-19, route type 20, transition 21-25, sequence 27-29, fix 30-34, fix region 35-36, fix section+subsection 37-38, **continuation 39**, path terminator 48-49, magnetic course 71-74, **altitude descriptor 83**, altitude 85-89, second altitude 90-94, speed 100-102 |
| `G` runway | ident 14-18, length 23-27, bearing 28-31 (tenths of a degree, magnetic), latitude 33-41, longitude 42-51, threshold elevation 67-71, displaced threshold 72-75, crossing height 76-77, width 78-80, localizer ident 82-85, category 86 |
| `I` localizer | ident 14-17, **category 18**, frequency 23-27 (hundredths of MHz), runway 28-32, course 52-55 |
| `A` airport | name 94-123, magnetic variation 52-56, elevation 57-61 |
| enroute waypoint (`SUSAEA`) | ident 14-18, region 20-21, then the first latitude/longitude pair |
| VHF navaid (`SUSAD`) | ident 14-17, region 20-21, **first** latitude/longitude pair is the VOR, the second is the DME |

Route type: SID `1`/`4` runway transition, `2`/`5` common, `3`/`6` enroute transition, **`T` Vector
SID**; STAR `1`/`4`/`7` enroute, `2`/`5`/`8` common, `3`/`6`/`9` runway. Approach `A` is an
approach transition, any other letter is the final segment.

### The four faults, as they look in a file

1. **A `RWnn` leg resolved against the wrong airport.** A runway is keyed by airport; taking the
   first record with that designator puts a Kalamazoo threshold in Alaska and an O'Hare one in
   Florida, and it looks like a valid coordinate. **Resolve a leg's fix by the section the leg
   names (cols 37-38), and a runway only inside its own airport.**
2. **A continuation record read as a leg.** Continuation number (col 39) `0` or `1` is a leg;
   `2` or more is text (`ALNAV/VNAV`) with no altitude. Read as a leg it is a second copy of the
   previous fix, `FORTZ >=2200 | FORTZ` or `YACHT >=1500 | YACHT 0/1`.
3. **A navaid at its DME position.** The VOR pair is first. About 0.1 NM, invisible by eye.
4. **The suffix after the runway.** Ident is type, two digits, `L`/`R`/`C` or `-`, then the
   optional suffix: `H27LY` is *RNAV (RNP) Y RWY 27L*, `R17-Y` is *RNAV (GPS) Y RWY 17*.

**A fifth, found 2026-12-21 when the ZID fields were added (issue #65): an airport identifier of
three characters is space-padded in columns 7-10** (`I69 `, `6I2 `, `K62 `). Read as four fixed
characters it never equals the name it was asked for, so the field looks absent: no runways, no
procedures, *"no airport record"*. At CVG that dropped the five STARs CIFP codes at Clermont County.
`Cifp.pm` trims it. No field the ZLC, ZAU or R90 decks work has a three-character identifier, so
none of their output moved. The fixed manifest check (issue #91) flags it: I67, I69 and K62 come out
as mismatches before the trim.

### How to know a regeneration is right

- **Decode the previous cycle first and diff it against the previous file.** On 2026-10-20 a
  fresh decode of 260903 reproduced every procedure section of S56's reference, written by the
  corrected decoder on 2026-09-06, byte for byte, and the C90 and Big Sky deck data byte for byte. A decoder that
  cannot reproduce a file you trust is not ready to replace one you do not.
- **`verify.pl` against `IN_CIFP.txt`:** 286 procedures at the 24 Tier 0 fields, decoded set
  equal to manifest set at every field, and every fix resolves. Its other check compares a
  runway's category with its localizer's.
  **Until 2026-12-21 the kept script could not reproduce that count** (issue #91): it read an
  airport variable its loop never set, so it compared no procedure at any field and still printed
  *"mismatches: 0"*. Fixed, it reproduces 286 at the 24 fields on both 261001 and 260903, catches a
  manifest with one procedure dropped or renamed, and exits 2 rather than passing when it compared
  none. Read the count, not only the mismatch line. `rwy.pl` had the same slip in its heading line.
- **Prove a class of change before shipping it.** The phantom-leg correction was shown by
  collapsing the repeated fix in each old line and comparing with the new one: 84 of 84.

### Conventions the files carry, so a diff does not mislead

An altitude descriptor `H`, `J` or `V` (glide-slope and step-down annotations on approaches)
is written as the first altitude, "at". `/nnn` is written for any speed limit and does not
say at-or-below (275 records carry that flag). A path terminator `FM`, `VM`, `VA`, `VI`, `CA`
is *"[XX leg - not a fix]"*; `FC` is written as its fix, because an approach transition can
start on one. Minutes are taken back out of the decimal degrees, which is how the earlier files
rounded them; a tie can land on the other side of 0.01'. **`S` approaches are labelled
"VOR/DME required"**, a label inherited from the first generator and not verified against a
plate. A `T` route type is `coding: vector` in the identifier tables and `vector:true` in a deck.

---

## 9. The 2026-10-20 audit of the Tier 0 fields

Cycle **261001** against **260903**, 24 fields (C90's eight, AZO's six, S56's eight, Big Sky's
two): **the same 286 procedures and the same content.** The only record to differ is a Gary
minimum-sector-altitude record, which no tool carries. Every row of the §3 table for these
fields is unchanged (KORD 0/11/50, KMDW 0/3/16, KAZO/KGRR/KMKG/KBTL 0/0 with 6/13/8/5
approaches, KSLC 8/11/22, KBOI 2/5/16, KBZN 5/5/9). So what the audit found was in the decode:

- the four faults of §8 in the C90, AZO and Big Sky references (S56's was already corrected);
- the same radar-vector claim this file corrected on 2026-09-07 still standing in five places in
  the C90 and AZO decks and one in Big Sky (and in R90's, which was not touched, #66);
- **`KYANN` does exist in CIFP**, as an en route waypoint at N30 15 / W095 13 in Texas, so the
  statement that no such fix is in the cycle was wrong; it is not a Boise fix, and #48 stands;
- **Grand Rapids runway 35 is category 2 in its runway record and 1 in its localizer record**,
  and Salt Lake City runway 35 is category 1 in its runway record and `L` in its localizer
  record (that runway has an LDA approach and no ILS). In 261029 both records agree at both.
  The references print both numbers.

**Cycle 261029** (effective 2026-10-29) is carried by M98 only, for its SIDs. The other decks stayed on their
older cycles. It renames
BLOKR8 to BLOKR9 at four satellites, CARTR1/PITTT2/SKEES6/YUTES2 to CARTR2/PITTT3/SKEES7/YUTES3
at Salt Lake City, lengthens Kalamazoo 17/35 to 6,952 ft and moves FALIA at Bozeman to 8,200.
The owner skipped that roll; the next one is 261224, issue #65, and the decoder reproduces the whole job.
