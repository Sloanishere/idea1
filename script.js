const DEFAULT_SKILLS = ["Strength", "Focus", "Wisdom", "Charisma"];

const quotes = [
  "Keep going. You're leveling up in real life.",
  "Discipline is rare XP. You just earned it.",
  "The future you is proud of this.",
  "You're not just tracking — you're transforming."
];

let xp           = JSON.parse(localStorage.getItem("xpData"))       || {};
let history      = JSON.parse(localStorage.getItem("xpHistory"))    || [];
let customSkills = JSON.parse(localStorage.getItem("customSkills")) || [];

function persistAll() {
  localStorage.setItem("xpData",       JSON.stringify(xp));
  localStorage.setItem("xpHistory",    JSON.stringify(history));
  localStorage.setItem("customSkills", JSON.stringify(customSkills));
}

function timeAgo(ts) {
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 60)    return "just now";
  if (seconds < 3600)  return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function populateSkillSelect() {
  const select = document.getElementById("skill");
  const current = select.value;
  select.innerHTML = "";
  [...DEFAULT_SKILLS, ...customSkills].forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    select.appendChild(opt);
  });
  if ([...DEFAULT_SKILLS, ...customSkills].includes(current)) {
    select.value = current;
  }
}

function updateDisplay() {
  const display = document.getElementById("xpDisplay");
  display.innerHTML = "<h2>XP Totals</h2>";
  const allSkills = [...DEFAULT_SKILLS, ...customSkills];
  const trackedSkills = allSkills.filter(s => xp[s] !== undefined);
  if (trackedSkills.length === 0) {
    display.innerHTML += "<p class='no-history'>No XP logged yet.</p>";
    return;
  }
  trackedSkills.forEach(skillName => {
    const total    = xp[skillName] || 0;
    const level    = Math.floor(total / 100);
    const xpToNext = 100 - (total % 100);
    const pct      = total % 100;
    display.innerHTML += `
      <div class="skill-card">
        <strong>${skillName}</strong>: Level ${level} (${total} XP)
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
        <small>${xpToNext} XP to next level</small>
      </div>
    `;
  });
}

function updateHistoryDisplay() {
  const container = document.getElementById("historyDisplay");
  if (history.length === 0) {
    container.innerHTML = "<p class='no-history'>No activity yet.</p>";
    return;
  }
  container.innerHTML = "<h2>Recent Activity</h2>";
  history.forEach(entry => {
    const ago = timeAgo(entry.timestamp);
    container.innerHTML += `
      <div class="history-entry" data-id="${entry.id}">
        <span class="history-task">${entry.task}</span>
        <span class="skill-badge">${entry.skill}</span>
        <span class="history-xp">+${entry.points} XP</span>
        <span class="history-time">${ago}</span>
        <button class="delete-entry-btn" data-id="${entry.id}" aria-label="Delete entry">&#x2715;</button>
      </div>
    `;
  });
}

function updateCustomSkillsManager() {
  const list = document.getElementById("customSkillsList");
  list.innerHTML = "";
  if (customSkills.length === 0) {
    list.innerHTML = "<li class='no-history' style='padding:0.35em 0;font-size:0.85em;'>No custom skills yet.</li>";
    return;
  }
  customSkills.forEach(skillName => {
    const hasXp = xp[skillName] && xp[skillName] > 0;
    const li = document.createElement("li");
    li.className = "custom-skill-item";
    li.innerHTML = `
      <span>${skillName}</span>
      <button
        class="remove-skill-btn"
        data-skill="${skillName}"
        ${hasXp ? "disabled title='Cannot remove: skill has XP logged'" : ""}
      >Remove</button>
    `;
    list.appendChild(li);
  });
}

document.getElementById("xpForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const task   = document.getElementById("task").value.trim();
  const skill  = document.getElementById("skill").value;
  const points = parseInt(document.getElementById("points").value, 10);

  if (!xp[skill]) xp[skill] = 0;

  const prevLevel = Math.floor(xp[skill] / 100);
  xp[skill] += points;
  const newLevel = Math.floor(xp[skill] / 100);

  if (newLevel > prevLevel) {
    alert(`Level up! ${skill} is now Level ${newLevel}!\n${quotes[Math.floor(Math.random() * quotes.length)]}`);
  }

  const now = Date.now();
  const entry = { id: now.toString(), task, skill, points, timestamp: now };
  history.unshift(entry);
  if (history.length > 50) history.pop();

  persistAll();
  updateDisplay();
  updateHistoryDisplay();
  updateCustomSkillsManager();
  e.target.reset();
});

document.getElementById("addSkillForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const input = document.getElementById("newSkillName");
  const name  = input.value.trim();
  if (!name) return;

  const allSkills = [...DEFAULT_SKILLS, ...customSkills];
  if (allSkills.map(s => s.toLowerCase()).includes(name.toLowerCase())) {
    alert(`"${name}" already exists as a skill.`);
    return;
  }

  customSkills.push(name);
  persistAll();
  populateSkillSelect();
  updateCustomSkillsManager();
  input.value = "";
});

document.getElementById("customSkillsList").addEventListener("click", function (e) {
  if (!e.target.classList.contains("remove-skill-btn")) return;
  const skillName = e.target.dataset.skill;
  if (xp[skillName] && xp[skillName] > 0) return;
  customSkills = customSkills.filter(s => s !== skillName);
  persistAll();
  populateSkillSelect();
  updateCustomSkillsManager();
});

document.getElementById("historyDisplay").addEventListener("click", function (e) {
  if (!e.target.classList.contains("delete-entry-btn")) return;
  const id    = e.target.dataset.id;
  const index = history.findIndex(h => h.id === id);
  if (index === -1) return;

  const entry = history[index];
  if (xp[entry.skill] !== undefined) {
    xp[entry.skill] = Math.max(0, xp[entry.skill] - entry.points);
  }

  history.splice(index, 1);
  persistAll();
  updateDisplay();
  updateHistoryDisplay();
  updateCustomSkillsManager();
});

populateSkillSelect();
updateDisplay();
updateHistoryDisplay();
updateCustomSkillsManager();
