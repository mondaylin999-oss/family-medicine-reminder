const banner = document.getElementById("banner");
let home = null;

function showBanner(message) {
  banner.hidden = !message;
  banner.textContent = message || "";
}

function initials(name) {
  return String(name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function render() {
  document.getElementById("household-meta").textContent =
    `${home.household} · Caregiver ${home.caregiver} · ${home.today}`;

  const counts = home.summary.counts;
  document.getElementById("summary").innerHTML = `
    <div class="stat stat-overdue"><strong>${counts.overdue}</strong><span>Overdue</span></div>
    <div class="stat stat-due"><strong>${counts.due}</strong><span>Still due</span></div>
    <div class="stat stat-taken"><strong>${counts.taken}</strong><span>Taken</span></div>
    <div class="stat stat-skipped"><strong>${counts.skipped}</strong><span>Skipped</span></div>
  `;

  document.getElementById("dose-list").innerHTML = home.doses
    .map((dose) => {
      const open = dose.status === "due" || dose.status === "overdue";
      const actions = open
        ? `<div class="actions">
            <button type="button" data-taken="${dose.id}">Mark taken</button>
            <button type="button" class="skip" data-skip="${dose.id}">Skip</button>
          </div>`
        : `<span class="closed-note">${dose.actedAt ? "Updated" : ""}</span>`;
      return `
        <article class="dose dose-${dose.status}" data-dose="${dose.id}">
          <div class="time-block">
            <div class="time">${dose.time}</div>
            <span class="badge ${dose.status}">${dose.status}</span>
          </div>
          <div class="dose-body">
            <p class="dose-who"><strong>${dose.memberName}</strong></p>
            <p class="dose-med">${dose.medicineName} · ${dose.doseLabel}</p>
            <div class="meta">${dose.instructions}</div>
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
          <div class="avatar" aria-hidden="true">${initials(member.name)}</div>
          <div>
            <strong>${member.name}</strong>
            <div class="meta">${member.relation} · age ${member.age}</div>
            <div class="meta">${member.notes}</div>
          </div>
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
              <div>
                <strong>${item.name}</strong>
                <div class="meta">${item.memberName}</div>
              </div>
              <div class="refill-count">
                <strong>${item.remaining}</strong>
                <span>left</span>
              </div>
            </article>
          `
        )
        .join("")
    : `<p class="empty-note">No refill alerts right now.</p>`;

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
  const takenButton = event.target.closest("[data-taken]");
  const skipButton = event.target.closest("[data-skip]");
  const takenId = takenButton ? takenButton.getAttribute("data-taken") : null;
  const skipId = skipButton ? skipButton.getAttribute("data-skip") : null;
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
