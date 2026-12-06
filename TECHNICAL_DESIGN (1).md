# Genz Health: Technical Design

Design notes for the prototype in `index.html`. All data is simulated.

## 1. Goal

Rural patients far from a clinic need an early warning before they get seriously ill. ASHA workers and doctors need one ranked list showing who to call first. Patients need plain-language guidance in Hindi or English.

## 2. Architecture

- **One static file** (`index.html`): HTML, CSS and JavaScript together. No build step, no backend, no external script libraries. Only Google Fonts are loaded from the web.
- **Client-side only.** The "server" parts (patient records, SQL console, alerts, SMS) are simulated in the browser.
- **Storage:** browser `localStorage`, key `genzhealth_db_v1` (schema version 2). Every read and write is wrapped in `try/catch`, so the app still works if storage is blocked.
- **AI text** (shift briefing, daily routine) uses the host-provided `window.claude` sample hook when it exists. If it is missing or fails, the app shows built-in fallback text. No API key is needed.

## 3. Data flow

```
simulated devices ──► readings (every 3 s = 5 simulated min)
        │
        ▼
 risk score (NEWS2-style) ──► personal baseline (z-score) ──► forecast
        │                                                       │
        ▼                                                       ▼
 urgency ranking ◄────────── alerts (app + SMS) ◄───────── early warning
        │
        ▼
 Doctor dashboard · Patient view · Care hub
```

Each of the 7 fictional patients has a **baseline** and a **drift** target. A patient in `stable` mode moves toward baseline; in `drift` mode toward the drift values (for example SpO₂ falling to 87 for the COPD patient). Random noise is added each step. One patient has no device (manual entry).

## 4. Risk score

`score(r)` adds one sub-score per vital, each 0 to 3:

| Vital | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| SpO₂ (%) | 96 or more | 94-95 | 92-93 | below 92 |
| Systolic BP | 111-219 | 101-110 | 91-100 | 90 or less, or 220+ |
| Pulse | 51-90 | 41-50, 91-110 | 111-130 | 40 or less, or 131+ |
| Temp (°C) | 36.1-38.0 | 35.1-36.0, 38.1-39.0 | 39.1+ | 35.0 or less |
| Resp. rate | 12-20 | 9-11 | 21-24 | 8 or less, or 25+ |
| Glucose (mg/dL) | 70-179 | 180-249 | 54-69, 250-299 | below 54, or 300+ |

Respiratory rate is scored 0 when missing (patient without a device).

**Level:**

- `high`: total of 7 or more
- `medium` ("Needs review"): total of 5 or more, or any single vital scoring 3
- `stable`: otherwise

This is NEWS2-style with glucose added. It is decision support, not a diagnosis.

## 5. Early-warning forecast

`forecast(p)` looks at the last 6 scores:

1. Already `high`: report "already high", escalation active.
2. Fewer than 4 readings: no forecast.
3. Fit a straight line through the scores. If the slope is **0.4 per step or more**, estimate the time to reach 7: `ceil((7 - current) / slope) × 5 min`.
4. If that is **90 minutes or less**, show "Predicted to reach High risk in about N min". Otherwise "No escalation predicted".

The doctor view also shows which vitals add to the score ("why" bar) and each vital's z-score against the patient's own baseline.

## 6. Offline and SMS behaviour

- The header button toggles **Village network: online / offline**.
- While offline, readings are **cached on the device** (`queue`) and synced when the network returns.
- If a patient reaches `high` while offline, one **SMS-only alert** is raised (Hindi and English text) so the ASHA worker is still told.
- When online, alerts go as **App + SMS**.

## 7. Patient records (SQL-style tables)

Tables: `patients`, `doctors`, `reports`, `consults`, `messages`, `medicines`, `prescriptions`, `orders`, `checkins`, `doses`, `routines`, `consents`, `runs`, `records`.

The Care hub has a **read-only SQL console** that accepts one statement shape:

```
SELECT cols FROM table [WHERE a = b AND ...] [ORDER BY col [DESC]] [LIMIT n]
```

Anything else (INSERT, UPDATE, DELETE, DROP) is rejected. Patients see only their own rows.

## 8. Views and roles

| View | Role | Notes |
|---|---|---|
| Doctor | Doctor / ASHA | Ranked list, alerts, AI briefing, 600-patient evaluation |
| Patient | Patient / family | Status card, voice read-out, manual entry, Hindi / English |
| AI chat | Patient | Triage chat, 6 languages (Auto, Hindi, English, Bhojpuri, Awadhi, Urdu) |
| My health | Patient | Check-in, 7-day tracker, routine, medicine reminders, running, consent |
| Care hub | Patient / doctor | Consults, prescriptions, medical store, SQL console, emergency |
| Profile | Everyone | Details, health profile, emergency card, records, privacy |

Sign-in is a **demo OTP**: the 6-digit code is shown on screen as a fake SMS. There is no real authentication.

## 9. Evaluation (simulated cohort)

The "Run 600-patient simulation" button generates 300 stable and 300 deteriorating synthetic patients with the same simulator. It compares a plain alert (score 7 or more) with the forecast early warning and reports how early each fires. Synthetic data only: it shows the method, not clinical accuracy.

## 10. Privacy and safety

- No real patient data. All names and villages are fictional.
- Data stays in the user's browser; nothing is sent to a server by the app.
- Per-patient **consent** switches control whether AI and the doctor may use the records.
- AI output never gives a diagnosis or drug doses, and the UI says the doctor makes the clinical decision.
- Emergency section points to **108** (ambulance) and **112**.

## 11. Testing

`node test_scoring.js` loads the scoring block directly from `index.html` and checks the bands, the level rules (stable / medium / high), the missing-respiratory-rate case and the glucose extremes. Because it reads the real file, the tests cannot drift from the app.

## 12. Limitations and next steps

- Simulated vitals, not real devices. Next: connect BLE pulse oximeters and BP cuffs.
- `localStorage` is per device. Next: a real backend (database, auth, real SMS gateway).
- Thresholds are NEWS2-style and not clinically validated. Needs review by doctors before any real use.
- Forecast is a simple linear trend. Next: compare against richer models on real data.
