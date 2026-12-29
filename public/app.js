const banner = document.getElementById("banner");
let home = null;

function showBanner(message) {
  banner.hidden = !message;
  banner.textContent = message || "";
}

function render() {
  document.getElementById("household-meta").textContent =
    `${home.household} · Caregiver ${home.caregiver} · ${home.today}`;

  const counts = home.summary.counts;
  document.getElementById("summary").innerHTML = `
    <div class="stat"><strong>${counts.overdue}</strong><span>Overdue</span></div>
    <div class="stat"><strong>${counts.due}</strong><span>Still due</span></div>
    <div class="stat"><strong>${counts.taken}</strong><span>Taken</span></div>
    <div class="stat"><strong>${counts.skipped}</strong><span>Skipped</span></div>
  `;

  document.getElementById("dose-list").innerHTML = home.doses
    .map((dose) => {
      const open = dose.status === "due" || dose.status === "overdue";
      const actions = open
        ? `<div class="actions">
            <button type="button" data-taken="${dose.id}">Mark taken</button>
            <button type="button" class="skip" data-skip="${dose.id}">Skip</button>
          </div>`
        : `<span class="meta">${dose.actedAt ? "Updated" : ""}</span>`;
      return `
        <article class="dose" data-dose="${dose.id}">
          <div class="time">${dose.time}</div>
          <div>
            <strong>${dose.memberName}</strong> · ${dose.medicineName} · ${dose.doseLabel}
            <div class="meta">${dose.instructions}</div>
            <span class="badge ${dose.status}">${dose.status}</span>
          </div>
          ${actions}
        </article>
      `;
    })
    .join("");

  document.getElementById("member-list").innerHTML = home.members
    .map(
      (member) => `
        <article class="member">
          <strong>${member.name}</strong>
          <div class="meta">${member.relation} · age ${member.age}</div>
          <div class="meta">${member.notes}</div>
        </article>
      `
    )
    .join("");

  const refill = home.summary.refill;
  document.getElementById("refill-list").innerHTML = refill.length
    ? refill
        .map(
          (item) => `
            <article class="refill">
              <strong>${item.name}</strong>
              <div class="meta">${item.memberName} · ${item.remaining} left</div>
            </article>
          `
        )
        .join("")
    : `<p class="meta">No refill alerts right now.</p>`;

  const select = document.getElementById("member-id");
  select.innerHTML = home.members
    .map((member) => `<option value="${member.id}">${member.name}</option>`)
    .join("");
}

async function loadHome() {
  const response = await fetch("/api/home");
  home = await response.json();
  render();
}

async function post(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : "{}",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

document.getElementById("dose-list").addEventListener("click", async (event) => {
  const takenId = event.target.getAttribute("data-taken");
  const skipId = event.target.getAttribute("data-skip");
  try {
    if (takenId) {
      const result = await post(`/api/doses/${takenId}/taken`);
      home = result.home;
      showBanner(`${result.dose.medicineName} marked taken for ${result.dose.memberName}.`);
    } else if (skipId) {
      const result = await post(`/api/doses/${skipId}/skip`);
      home = result.home;
      showBanner(`${result.dose.medicineName} skipped for ${result.dose.memberName}.`);
    } else {
      return;
    }
    render();
  } catch (error) {
    showBanner(error.message);
  }
});

document.getElementById("add-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    home = await post("/api/medicines", {
      memberId: document.getElementById("member-id").value,
      name: document.getElementById("med-name").value,
      dose: document.getElementById("med-dose").value,
      time: document.getElementById("med-time").value,
      instructions: document.getElementById("med-notes").value,
    });
    render();
    showBanner("Medicine added to today’s list.");
    event.target.reset();
    document.getElementById("med-time").value = "18:00";
  } catch (error) {
    showBanner(error.message);
  }
});

document.getElementById("reset-btn").addEventListener("click", async () => {
  home = await post("/api/reset");
  render();
  showBanner("Demo data restored from the seed file.");
});

loadHome().catch((error) => showBanner(error.message));
