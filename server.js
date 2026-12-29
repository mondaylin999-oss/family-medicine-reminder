const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3007;
const DATA_DIR = path.join(__dirname, "data");
const SEED_PATH = path.join(DATA_DIR, "seed.json");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function loadStore() {
  if (!fs.existsSync(STORE_PATH)) {
    fs.copyFileSync(SEED_PATH, STORE_PATH);
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
}

function saveStore(store) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function memberById(store, id) {
  return store.members.find((member) => member.id === id);
}

function medicineById(store, id) {
  return store.medicines.find((medicine) => medicine.id === id);
}

function decorateDose(store, dose) {
  const member = memberById(store, dose.memberId);
  const medicine = medicineById(store, dose.medicineId);
  return {
    ...dose,
    memberName: member ? member.name : "Unknown",
    relation: member ? member.relation : "",
    medicineName: medicine ? medicine.name : "Unknown",
    doseLabel: medicine ? medicine.dose : "",
    instructions: medicine ? medicine.instructions : "",
  };
}

function summary(store) {
  const todayDoses = store.doses.filter((dose) => dose.date === store.today);
  const counts = { taken: 0, due: 0, overdue: 0, skipped: 0, total: todayDoses.length };
  for (const dose of todayDoses) {
    counts[dose.status] = (counts[dose.status] || 0) + 1;
  }
  const refill = store.medicines
    .filter((medicine) => medicine.remaining <= medicine.refillBelow)
    .map((medicine) => ({
      id: medicine.id,
      name: medicine.name,
      remaining: medicine.remaining,
      memberName: memberById(store, medicine.memberId)?.name || "Unknown",
    }));
  return { counts, refill };
}

function homePayload(store) {
  return {
    household: store.household,
    caregiver: store.caregiver,
    today: store.today,
    members: store.members,
    medicines: store.medicines.map((medicine) => ({
      ...medicine,
      memberName: memberById(store, medicine.memberId)?.name || "Unknown",
    })),
    doses: store.doses
      .filter((dose) => dose.date === store.today)
      .map((dose) => decorateDose(store, dose))
      .sort((a, b) => a.time.localeCompare(b.time)),
    summary: summary(store),
  };
}

function markDose(id, status) {
  const store = loadStore();
  const dose = store.doses.find((item) => item.id === id);
  if (!dose) {
    return { error: "Dose not found.", statusCode: 404 };
  }
  if (dose.status === "taken" || dose.status === "skipped") {
    return { error: "This dose is already closed.", statusCode: 409 };
  }
  dose.status = status;
  dose.actedAt = new Date().toISOString().slice(0, 19);
  if (status === "taken") {
    const medicine = medicineById(store, dose.medicineId);
    if (medicine && medicine.remaining > 0) {
      medicine.remaining -= 1;
    }
  }
  saveStore(store);
  return { dose: decorateDose(store, dose), home: homePayload(store) };
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "Family Medicine Reminder", port: PORT });
});

app.get("/api/home", (_req, res) => {
  res.json(homePayload(loadStore()));
});

app.post("/api/doses/:id/taken", (req, res) => {
  const result = markDose(req.params.id, "taken");
  if (result.error) {
    return res.status(result.statusCode).json({ error: result.error });
  }
  res.json(result);
});

app.post("/api/doses/:id/skip", (req, res) => {
  const result = markDose(req.params.id, "skipped");
  if (result.error) {
    return res.status(result.statusCode).json({ error: result.error });
  }
  res.json(result);
});

app.post("/api/medicines", (req, res) => {
  const memberId = String(req.body?.memberId || "").trim();
  const name = String(req.body?.name || "").trim();
  const doseLabel = String(req.body?.dose || "").trim();
  const time = String(req.body?.time || "").trim();
  const instructions = String(req.body?.instructions || "").trim() || "Follow the pack label.";
  if (!memberId || !name || !doseLabel || !time) {
    return res.status(400).json({ error: "Member, medicine name, dose, and time are required." });
  }
  const store = loadStore();
  if (!memberById(store, memberId)) {
    return res.status(400).json({ error: "Choose a household member." });
  }
  const medicineId = `med-${Date.now()}`;
  const medicine = {
    id: medicineId,
    memberId,
    name,
    dose: doseLabel,
    times: [time],
    instructions,
    remaining: 14,
    refillBelow: 5,
  };
  store.medicines.push(medicine);
  store.doses.push({
    id: `d-${Date.now()}`,
    medicineId,
    memberId,
    date: store.today,
    time,
    status: "due",
    actedAt: null,
  });
  saveStore(store);
  res.status(201).json(homePayload(store));
});

app.post("/api/reset", (_req, res) => {
  fs.copyFileSync(SEED_PATH, STORE_PATH);
  res.json(homePayload(loadStore()));
});

app.listen(PORT, "0.0.0.0", () => {
  loadStore();
  console.log(`Family Medicine Reminder running at http://localhost:${PORT}`);
});
