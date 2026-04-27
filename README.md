# The Biotech Committee Readout

Static-site diagnostic survey for biotech SaaS founders & marketers. Forks the visual language of `readout.norml.studio` (Foundation Readout) — same color tokens, layout, and tone — and replaces the content with a 20-field, segment-branched questionnaire on the four-gates committee-sale framework.

## Files

```
biotech-readout/
├── index.html      single entry point — loads survey.js + app.js
├── styles.css      design tokens (cream / deep-blue / orange / chartreuse), typography, components
├── survey.js       survey definition: 4 sections + 8 segment branches
├── app.js          render + state + validation + submit
└── README.md       this file
```

Zero build step. Open `index.html` in a browser, or serve the folder over any static host (Vercel / Netlify / a plain S3 bucket).

```sh
cd biotech-readout
python3 -m http.server 8000
# → http://localhost:8000/
```

## How it flows

1. **Landing** — hero + four-gates explainer + CTA "Start the Readout".
2. **Section 1 — Where you are** (4 questions: stage, segment, role, ACV). Q2 picks the branch.
3. **Section 2 — How you sell** (5 questions: cycle, committee, discovery, champion-fail rate, 6mo trigger).
4. **Section 3 — Your segment specifics** (5 branched questions, segment vocabulary: incumbents, compliance, scope, champion role, conferences).
5. **Section 4 — The four gates + what is next** (4 questions + email + soft CTA).
6. **Submit → Thanks screen.** Payload is POSTed to `WEBHOOK_URL` (or stored under `localStorage['biotech-readout-last-payload']` when no webhook is configured).

State persists across reloads in `localStorage` under `biotech-readout-state`.

## Wire up the webhook

Edit `app.js`, set:

```js
const WEBHOOK_URL = 'https://hooks.airtable.com/workflows/v1/genericWebhook/...';
```

The payload shape is:

```json
{
  "submitted_at": "2026-04-27T12:34:56.000Z",
  "user_agent": "...",
  "segment": "B",
  "segment_label": "Lab informatics",
  "answers": {
    "Q1": "Series A",
    "Q2": "B",
    "Q3": "VP Marketing",
    "Q6": ["CSO / VP R&D / Head of Discovery", "CIO / Head of IT / Research IT"],
    "Q19": "you@company.com",
    ...
  }
}
```

## Generating the personal snapshot (manual / Opus-assisted)

The site does not call any LLM at submit time — by design. Within 24h:

1. Pull the new submission from Airtable / wherever the webhook landed.
2. Run the answers through Claude Opus with a curated system prompt that includes:
   - The four-gates frame.
   - Benchmark data from our research (sources cited).
   - Segment-specific incumbents, regulations, and conferences.
   - The named compliance gates by segment.
3. Review/edit the output (5–10 min per response).
4. Export to PDF, send personally from Max / Zhenia.

This keeps quality high and avoids generic-AI-output reputation risk during the cold-outreach phase. Move to real-time generation later, when N=100+ and patterns are stable.

## Replace stub fonts before launch

`styles.css` substitutes Pangram Sans → Bricolage Grotesque, and Geist → Inter. Once Pangram Sans is licensed for the project (it is what `readout.norml.studio` uses), update `--font-heading` and `--font-body` in `:root` and adjust the `<link>` in `index.html`.

## Design tokens (lifted from Foundation Readout)

```
--background:  #F8F4ED   (cream)
--foreground:  #272722   (near-black)
--deep-blue:   #003049   (primary text/headings)
--primary:     #FF5D0C   (CTA orange)
--accent:      #CCF409   (chartreuse — selected option)
--muted:       #DBCFBE   (soft beige — borders/cards)
```

## What to test before going live

- All 8 segment branches render (set Q2 to A/B/C/D/E/F/G/H and walk through).
- Validation: try submitting Section 1 without selecting Q1, Q2, Q3, Q4 — each should flag.
- Email regex catches obvious typos.
- Mobile (<640px) progress bar collapses to step numbers.
- localStorage persists progress across reload.
- No webhook configured → payload lands in `localStorage['biotech-readout-last-payload']`.
- Webhook configured → POST request lands in your endpoint.

## What is intentionally not here

- No real-time LLM analysis on the site (decision: pure-bulk; quality > immediacy).
- No Calendly embed on the thanks page (the personal email includes the booking link if Q20 = "Yes — book me").
- No tracking pixel. Add your own (Plausible/Posthog/etc.) if you want it.
- No A/B test harness yet. Add later when N is meaningful.
