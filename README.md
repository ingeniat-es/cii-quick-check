# CII Quick-Check (v0.1.1)

Chrome extension (Manifest V3) that gives an **indicative IMO Carbon Intensity Indicator (CII) rating, A to E**, from deadweight, annual distance and annual fuel burn. It runs entirely in the popup: no servers, no permissions, no tracking.

Chrome Web Store: https://chromewebstore.google.com/detail/cii-quick-check/mhobokddidimabmjocgllmhokgdfmonn

## What it does

- Inputs: ship type, reporting year (2023–2030), fuel with editable CO₂ factor, DWT, annual distance (nm) and annual fuel burn (t).
- Outputs: attained CII (g CO₂ / dwt·nm), required CII, 2019 reference line, reduction factor Z, attained ÷ required, A–E rating and each rating-band limit.
- Extras: plain-language insights, annual fuel at the upper limit of each band, a copyable summary, and a Method & references panel.
- Inputs are saved locally in the popup so they survive closing it.

## Method

1. Attained CII (supply-based AER) = fuel (t) × CF × 10⁶ ÷ (DWT × distance nm). Transport work is capacity × total distance travelled, as restated in MEPC.412(84).
2. Reference line CII_ref = a × Capacity^(−c), using MEPC.353(78), Table 1. Capacity is DWT, except bulk carriers ≥ 279,000 DWT, which use 279,000, and LNG carriers < 65,000 DWT, which use 65,000.
3. Required CII = CII_ref × (1 − Z). Z follows MEPC.338(76) as amended by MEPC.400(83): 2023 5%, 2024 7%, 2025 9%, 2026 11%, 2027 13.625%, 2028 16.25%, 2029 18.875%, 2030 21.5%.
4. Rating boundaries = required CII × dᵢ from MEPC.354(78), Table 1. A ≤ d1, B ≤ d2, C ≤ d3, D ≤ d4, otherwise E.
5. Fuel CO₂ factors CF (t CO₂ / t fuel) follow MEPC.364(79): LFO 3.151, HFO 3.114, MDO/MGO 3.206, LNG 2.750, methanol 1.375, LPG propane 3.000, LPG butane 3.030.

Ship types covered are DWT-based: bulk carrier, gas carrier, tanker, container ship, general cargo ship, refrigerated cargo carrier, combination carrier and LNG carrier. Ro-ro, vehicle carrier and cruise ships use gross tonnage and are not covered.

## Limitations

- Indicative only: not verified IMO DCS data and not a compliance statement.
- No G5 correction factors or voyage adjustments from MEPC.355(78).
- One fuel at a time; for multi-fuel ships enter a mass-weighted CF or compute CO₂ total first.
- Rating at exactly a boundary uses the better grade (≤).
- Z is defined only to 2030. IMO CII Phase 2 may change the metric, idle-time treatment or correction factors after 2026.
- Fuel labels use IMO references. The IMO tables have no “VLSFO” row; choose the row matching the bunker grade.

## Install for testing

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Choose **Load unpacked**.
4. Select this folder.

## Files

- `manifest.json` — Manifest V3 definition
- `popup.html`, `popup.js` — offline popup and calculator
- `icons/` — extension icons
- `CITATION.cff`, `LICENSE` — citation and licence

## Changelog

- **0.1.1** — saved-input restore fix, corrected fuel-burn table, IMO fuel labels, verified references, Phase 2/LNG notes, new icons.
- **0.1.0** — first version.
