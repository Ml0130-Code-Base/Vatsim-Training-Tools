# Source Document Index — minniecenter.org/docs

Downloaded 2026-08-31 from the VATSIM Minneapolis ARTCC (vZMP) documents page,
`https://minniecenter.org/docs`. Scope of this pull: the eight facilities the owner named —
**M98, ZMP, RST, MSP, STP, ANE, FCM, MIC** — plus the ZMP-wide reference material that
describes them.

PDFs live in `source-docs/`; `pdftotext -layout` extractions live in `source-docs/txt/`.
**Every file in this pull is a genuine PDF** (magic bytes `%PDF` verified on all 27). This is
worth stating because the older copies described in `CLAUDE.md` were mangled — some were plain
text with CRLF endings, some were zip archives of per-page JPEG + TXT. The files served today
are clean, so re-download rather than trusting an old local copy.

## What was pulled

| Local file | Title on the site | Effective | Pages | Text? |
|---|---|---|---|---|
| `M98_7110_26B.pdf` | M98 TRACON 7110.26B | 2026-11-01 | 102 | yes |
| `MSP_ATCT_7110_26H.pdf` | MSP ATCT 7110.26H | 2026-11-01 | 76 | yes |
| `MSP_M98_LOA.pdf` | MSP-M98 LOA | 2026-11-01 | 104 | yes |
| `ZMP_M98_LOA.pdf` | ZMP-M98 LOA | 2026-11-01 | 24 | yes |
| `M98_RST_LOA.pdf` | M98-RST LOA | 2026-11-01 | 6 | yes |
| `ZMP_RST_LOA.pdf` | ZMP-RST LOA | 2023-12-27 | 4 | yes |
| `M98_SAT_LOA.pdf` | M98-Satellite ATCT LOA | 2026-11-01 | 7 | yes |
| `ANE_FCT_7110_65.pdf` | ANE FCT 7110.65 CHG 1 | 2025-11-30 | 9 | yes |
| `FCM_ATCT_7110_1A.pdf` | FCM ATCT 7110.1A CHG 1 | 2025-11-30 | 15 | yes |
| `MIC_ATCT_7220_3N.pdf` | MIC ATCT 7220.3N CHG 1 | 2025-11-30 | 11 | yes |
| `STP_ATCT_7220_3Q.pdf` | STP ATCT 7220.3Q CHG 1 | 2025-11-30 | 16 | yes |
| `RST_ATCT_7110_9A.pdf` | RST ATCT 7110.9A | — | 27 | yes |
| `M98_ATCT_Reference.pdf` | M98 ATCT Reference (satellite quick card) | — | 1 | yes |
| `ZMP_Minor_TRACON_Reference.pdf` | ZMP Minor TRACON Reference | 2015-01-01 | 5 | yes |
| `ZAU_ZMP_Approach_Controls_LOA.pdf` | ZAU/ZMP Approach Controls LOA | 2026-07-08 | 7 | yes |
| `REF_ZMP_LOA_Routes.pdf` | ZMP LOA Routes Reference (Tier 1) | 2022-01-27 | — | yes |
| `ZMP_Order_7210_1F.pdf` | ZMP Order 7210.1F ARTCC Administrative Manual | — | 31 | yes |
| `ZMP_Order_3120_4F.pdf` | ZMP Order 3120.4F Controller Training Manual | — | 59 | yes |
| `ZMP_Order_7200_1O.pdf` | ZMP Order 7200.1O CHG 2 | — | 135 | yes |
| `ZMP_ATCSOP_v7.pdf` | ZMP ATCSOP Rev 7 (legacy) | — | 128 | yes |
| `ZMP_Strip_Marking.pdf` | ZMP Order N7110.101 Flight Progress Strips | — | 12 | yes |
| `ZMP_Control_Towers.pdf` | ZMP Control Towers (chart) | — | 1 | partial |
| `ZMP_Low_Sectors.pdf` | ZMP Low Sectors (chart) | — | 1 | **labels only** (corrected; `../ZMP/claude_Source_Documents_Index.md`) |
| `ZMP_High_Sectors.pdf` | ZMP High Sectors (chart) | — | 1 | **no** |
| `ZMP_Approach_Sectors.pdf` | ZMP Approach Sectors (chart) | — | 1 | **no** |
| `MSP_Departure_Headings.pdf` | MSP Tower Departure Headings (chart) | — | 4 | **no** |
| `M98_SATS.pdf` | M98 Satellites (chart) | — | 1 | **no** |

## Documents that are pictures, and what is therefore still unread

These carry no usable text layer. **They can be rendered and read since 2026-12-22**
(`tools/pdf/render.ps1`, root `CLAUDE.md` section 6); none has been yet. Until a page is read, anything that
would come off it remains **unverified** and must not be inferred:

- `ZMP_Low_Sectors.pdf`, `ZMP_High_Sectors.pdf`, `ZMP_Approach_Sectors.pdf` — the ZMP sector
  maps. The sector *numbers* around M98 are recoverable from ZMP-M98 LOA Table 1 (see
  `claude_ZMP_Reference.md`); their *boundaries* are not.
- `MSP_Departure_Headings.pdf` and `M98_SATS.pdf` — heading and satellite-split diagrams.
- **Appendix A of M98 7110.26B** (delegated-airspace diagrams, one set per runway configuration; the
  Area F pages of 26A are gone and a *Land 35 – Depart 12 Departure Close In* diagram is new) — the
  near/far gate designation, the ACDA shelves, Area R and the STP Shelf are all *drawn* there and
  nowhere written. **Not re-read on 2026-11-08** — the text layer was diffed, the pictures were not. This is the single largest remaining gap.
- **Appendix E of M98 7110.26B** — the MVA chart.
- **Appendix A of both RST letters of agreement** — the RST delegated-airspace depiction. Still
  unread, exactly as `CLAUDE.md` already records.
- **Attachments A–D of the ZMP-M98 LOA** — sector map, SIDs, conventional STARs, RNAV STARs,
  and the eleven approach-control airspace/frequency plates.
- **Attachments 1–7 of the MSP-M98 LOA** — M98 airspace, departure configurations, satellite
  split, MSP airspace, MVA chart, preferential tower headings, wind charts.

## Not pulled

The docs page also carries LOAs and tower orders for facilities outside the eight requested:
ZLC, ZKC, ZAU, ZDV, ZOB, CZWG enroute LOAs; OMA/LNK/R90; DSM/ALO; GRB/ATW; DLH; BIS; FAR; SUX;
FSD; and the ZMP underlying towers STC, CWA, EAU, GRI, LSE, TVC, SAW. Pull those if the scope
widens.

**The vATIS profile has since been pulled** — 2026-09-21, from the ARTCC's GitHub releases rather
than the `vATIS 4_1 - ZMP.zip` on the docs page. It is ARTCC-wide rather than M98-only, so it is
filed at `ZMP/_vatis/claude_ZMP_vATIS_Reference.md` with its own pull recipe and serial. See below.

## vATIS profile — a fifth source, ARTCC-wide

Not one of the four sources in root `CLAUDE.md` §10, and it answers a question none of them do:
**what each tower advertises, in the words it broadcasts.**

| | |
|---|---|
| pull | `curl -sL -o "vATIS Profile - ZMP.json" https://github.com/minneapolis-artcc/vatis/releases/latest/download/vATIS.Profile.-.ZMP.json` |
| citation | **vATIS ZMP 2026012401** — quote the `updateSerial`, the way a CIFP cycle is quoted |
| contents | 18 stations, 134 presets; KMSP split into Arrival (9 configs) and Departure (8) |
| size / md5 | 1,223,367 bytes · `2ab4ecaacfd6ee65bd56963eae9e7994` |
| committed? | **No.** §6 requires a reproducible pull, not the bytes; the release URL is stable |

**The URL is `/latest/`, so it moves.** A pull returning a different serial is a new revision, and
the differences are a finding to record rather than to overwrite silently.

**It carries no geometry and does not say which runway transition ZMP assigns** — §7 and issue #15
are both untouched by it. Full statement of what it can and cannot answer in the reference file.

## Owner-supplied, 2026-10-28 — vZMP PBN Phase II briefing

| | |
|---|---|
| file | `vZMP PBN Phase II Procedure Changes.pdf` (the owner's Downloads folder) |
| title / date | *vZMP PBN Phase II Procedure Changes*, Minneapolis ARTCC; cover dated 10/29/2026 |
| pages / text | 25 pages, `%PDF-1.4`; **about 4 KB of text — the rest is 17 embedded JPEGs** (SID comparison chart, four SID maps, two prototype SNOWZ1 and HTDSH1 plates, the airspace charts, the scratchpad table) |
| size / md5 | 1,687,426 bytes · `28956628108a3152e46ad4192dce68aa` |
| pull | **none** — handed over by the owner; no URL is known |
| committed? | **No.** Whether the briefing is public is not known, and the repository is public (root `CLAUDE.md` §13). The transcription is in `claude_M98_PBN_Phase_II_Reference.md` |
| not an order | a briefing ahead of the SOP and LOA revisions it announces; **it supersedes nothing** |

**How it was read.** `pdftotext -layout` gets the slide text. The images were carved with
a `perl` script that finds each `/DCTDecode` stream and writes it out as a `.jpg` — the same method that
recovered the DDA chart pages — and read by eye. The airspace charts' altitude blocks were **not** transcribed.

## Refresh of 2026-11-08 — the orders effective 2026-11-01

The owner supplied ten documents on 2026-11-08 (issue #61, item 8). **Six replaced the files above**; four
were byte-identical to what the folder already held and changed nothing.

| Local file | Replaces | Effective | Pages (form feeds) | md5 |
|---|---|---|---|---|
| `M98_7110_26B.pdf` | `M98_7110_26A.pdf` (git rename) | 2026-11-01 | 102 | `2ecdbd3b882b8b3a0841472d7ab9b0db` |
| `MSP_ATCT_7110_26H.pdf` | `MSP_ATCT_7110_26G.pdf` (git rename) | 2026-11-01 | 76 | `520d90225388d47354970fb20efe0760` |
| `MSP_M98_LOA.pdf` | itself, 2026-03-31 edition | 2026-11-01 | 104 | `bf28b9e6c3b7413f2e5e5f8e2dc5f9b7` |
| `ZMP_M98_LOA.pdf` | itself, 2026-03-31 edition | 2026-11-01 | 24 | `ec49c42c4ba792744d75dd9bdc686831` |
| `M98_RST_LOA.pdf` | itself, 2026-03-31 edition | 2026-11-01 | 6 | `2956a71ce2918fb33c0b861c2a0f19e8` |
| `M98_SAT_LOA.pdf` | itself, 2025-11-30 edition | 2026-11-01 | 7 | `8474a0b5da81c257b42f5149508d57ac` |

**Unchanged, verified byte-identical to the copies held:** `MIC_ATCT_7220_3N.pdf`, `FCM_ATCT_7110_1A.pdf`,
`ANE_FCT_7110_65.pdf`, `STP_ATCT_7220_3Q.pdf` — the four satellite tower orders — so nothing in
`claude_M98_Satellite_Towers_Reference.md` that rests on them moved.

- **These were not pulled with the curl recipe below.** The owner supplied the files and the folder's PDFs
  were replaced from them. The site recipe is untested against the November editions; the titles inside the
  documents are what identify them (see the note on stale URLs at the end of this file).
- **Pictures, re-checked.** The three dispersal-area sheets and the MVA chart carved from the MSP-M98 LOA
  are byte-identical to the March carves (`claude_M98_DDA_Geometry.md`), so the traced polygon stands.
  **Not re-read:** the LOA attachments and the ZMP-M98 LOA's images beyond those, and Appendix A of
  7110.26B.
- **The text layers were diffed against the previous extractions**, paragraph by paragraph; the deltas are
  recorded in each reference file's own change section, not here.

## Regenerating this pull

```bash
curl -sSL -o "source-docs/M98_7110_26B.pdf" "https://minniecenter.org/file/M98%207110.26.pdf"
```

Filenames on the site contain spaces; they must be percent-encoded or the request 404s. The
site's own filenames are stale in several cases (`MSPM98_Order_7110_26E.pdf` serves 7110.26G,
`ZMP Order 7200-1N.pdf` serves 7200.1O, `ZMP_7120_1F.pdf` serves 7210.1F) — trust the title
inside the document, not the URL.
