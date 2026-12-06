 Genz Health

Remote patient monitoring prototype for rural Uttar Pradesh. It helps ASHA workers and doctors spot a worsening patient early, and gives patients plain-language guidance in Hindi and English.

**Live demo:** https://riyarajawat2006-create.github.io/Index.html/

> **Demo only.** All patients and vitals are simulated. This is not a medical device and does not replace a doctor.

## Run it

Everything is in one file, `index.html`. No install, no build, no backend.

Open the live demo link above, or run it locally:

1. Download or clone the repo.
2. Open `index.html` in any modern browser (works on mobile too).

The live demo is hosted with GitHub Pages (**Settings → Pages → Deploy from branch → `main` / root**).

## What it does

The app has several views, switched from the tab bar.

| View | For | What you get |
|---|---|---|
| **Doctor** | Doctor / ASHA | Patients ranked by urgency, vitals, early-warning alerts, AI shift briefing |
| **Patient** | Patient / family | Simple status card (Hindi / English), voice read-out, manual vitals entry, ask-a-question box |
| **AI chat** | Patient | Triage chat in 6 languages: Auto, Hindi, English, Bhojpuri, Awadhi, Urdu |
| **My health** | Patient | Daily check-in, 7-day tracker, insights, daily routine, medicine reminders, running tracker, privacy and consent |
| **Care hub** | Patient | Connect with a doctor, prescriptions, medical store, read-only SQL console, emergency assistance |
| **Profile** | Everyone | Personal details, health profile, emergency card, records, practice profile (doctors), account |
| **Analytics / Health** | Patient | Health analytics and prediction |

## How the risk scoring works

- **NEWS2-style score** from vitals, bucketed into stable, medium and high.
- **Personal baseline (z-score)** so each patient is compared with their own normal.
- **Forecast early warning** that flags a patient who is trending worse before the threshold is crossed.
- **Data science check:** a built-in button generates 600 synthetic patients (half stable, half deteriorating) and compares a plain threshold alert (score 7 or more) with the forecast alert. Synthetic data only, so it shows the method, not clinical accuracy.

## Other features

- **Works offline:** data is kept in the browser (`localStorage`), with an SMS fallback flow when the village network is down (toggle "Village network" in the header to try it).
- **Live simulation:** a "Run live demo" button plays a deteriorating-patient scenario, and Pause stops it.
- **Voice:** status can be read aloud using the browser's speech synthesis.
- **E-prescription and SQL records:** doctors write prescriptions; a read-only SQL console supports `SELECT cols FROM table [WHERE ...] [ORDER BY ...] [LIMIT n]`.
- **Emergency help:** one-tap emergency section (108 / 112).
- **Light / dark theme** toggle.

## Repo files

| File | Purpose |
|---|---|
| `index.html` | The complete app |
| `TECHNICAL_DESIGN.md` | Design notes |
| `test_scoring.js` | Scoring tests |
| `package.json` | Project metadata |
| `env.example` | Example environment variables |
| `LICENSE` | MIT |

## Limitations

- Simulated data only, no real patient records.
- Risk scores and AI answers are decision support, not diagnosis. A doctor makes every clinical decision.
- Data stays in the user's own browser.

## License

MIT, see `LICENSE`.
