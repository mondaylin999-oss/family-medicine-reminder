# Family Medicine Reminder

Local prototype for the HackForTomorrow idea **Family Medicine Reminder**. One caregiver can see today’s doses for the whole household, mark a dose taken or skipped, watch refill counts, and add a medicine. Demo data is stored in this repo. No paid API key is required.

This folder is the project root inside `07-hackfortomorrow-family-medicine-reminder.zip`.

This is a household reminder board. It does not give medical advice, diagnose conditions, or replace a clinician.

## What you can try

1. Open the board and note the overdue Vitamin D3 dose for Ananya Iyer.
2. Mark that overdue dose as taken.
3. Confirm the overdue count drops and the refill watch still lists low supplies.
4. Add a new medicine for Kabir Iyer.
5. Use **Reset demo data** to restore `data/seed.json`.

## Run locally

Requirements: Node.js 18 or newer, npm.

```bash
cd hackfortomorrow-family-medicine-reminder
npm install
npm start
```

Then open [http://localhost:3007](http://localhost:3007).

The server listens on port **3007**. To use another port:

```bash
PORT=3456 npm start
```

No build step is required. The first start copies `data/seed.json` to `data/store.json`.

## Idea brief

Round 1 asks for one short PDF covering the problem, who faces it, how the idea helps, and what will be built.

- PDF: `docs/idea.pdf`
- Source: `docs/idea.md`

## Seeded demo data

`data/seed.json` includes the Iyer household, four members, five medicines, and today’s dose list for 29 December 2026.

## Project layout

```text
hackfortomorrow-family-medicine-reminder/
  README.md
  package.json
  server.js
  data/seed.json
  public/index.html
  public/styles.css
  public/app.js
  docs/idea.md
  docs/idea.pdf
```
