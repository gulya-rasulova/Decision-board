const STORAGE_KEY = "decision_board_data_v1";
const THEME_KEY = "decision_board_theme";

// İlk açılış üçün nümunə məlumat
const defaultDecisions = [
  {
    id: crypto.randomUUID(),
    title: "Harada oxuyum?",
    options: [
      { id: crypto.randomUUID(), text: "Kitabxana" },
      { id: crypto.randomUUID(), text: "Ev" },
      { id: crypto.randomUUID(), text: "Kafe" }
    ],
    selectedOptionId: null
  }
];

let decisions = loadDecisions();
let activeDecisionId = decisions.length > 0 ? decisions[0].id : null;

// DOM elementləri
const themeToggle = document.getElementById("themeToggle");
const newDecisionForm = document.getElementById("newDecisionForm");
const newDecisionInput = document.getElementById("newDecisionInput");
const decisionList = document.getElementById("decisionList");

const emptyState = document.getElementById("emptyState");
const decisionView = document.getElementById("decisionView");
const activeDecisionTitle = document.getElementById("activeDecisionTitle");
const activeDecisionMeta = document.getElementById("activeDecisionMeta");
const editDecisionBtn = document.getElementById("editDecisionBtn");
const deleteDecisionBtn = document.getElementById("deleteDecisionBtn");

const addOptionForm = document.getElementById("addOptionForm");
const newOptionInput = document.getElementById("newOptionInput");
const validationMsg = document.getElementById("validationMsg");
const optionsList = document.getElementById("optionsList");
const resultBanner = document.getElementById("resultBanner");

// localStorage funksiyaları
function loadDecisions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultDecisions;
  } catch {
    return defaultDecisions;
  }
}

function saveDecisions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
}

// Tema (Dark / Light mode)
function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
  }
}

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
});

// Validasiya mesajı
function showValidation(message) {
  validationMsg.textContent = message;
  validationMsg.classList.remove("hidden");
  setTimeout(() => {
    validationMsg.classList.add("hidden");
  }, 3000);
}

// Qərar əlavə etmək
newDecisionForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = newDecisionInput.value.trim();
  if (!title) return;

  const newDecision = {
    id: crypto.randomUUID(),
    title,
    options: [],
    selectedOptionId: null
  };

  decisions.unshift(newDecision);
  activeDecisionId = newDecision.id;
  newDecisionInput.value = "";
  saveDecisions();
  render();
});

// Qərarı redaktə etmək
editDecisionBtn.addEventListener("click", () => {
  const decision = getActiveDecision();
  if (!decision) return;

  const updatedTitle = prompt("Yeni sual başlığını daxil edin:", decision.title);
  if (updatedTitle !== null && updatedTitle.trim() !== "") {
    decision.title = updatedTitle.trim();
    saveDecisions();
    render();
  }
});

// Qərarı silmək
deleteDecisionBtn.addEventListener("click", () => {
  const decision = getActiveDecision();
  if (!decision) return;

  const confirmed = confirm(`"${decision.title}" qərarını silmək istədiyinizə əminsiniz?`);
  if (!confirmed) return;

  decisions = decisions.filter((d) => d.id !== decision.id);
  activeDecisionId = decisions.length > 0 ? decisions[0].id : null;
  saveDecisions();
  render();
});

// Seçim əlavə etmək
addOptionForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const decision = getActiveDecision();
  if (!decision) return;

  const text = newOptionInput.value.trim();
  if (!text) {
    showValidation("Seçim boş ola bilməz.");
    return;
  }

  const isDuplicate = decision.options.some(
    (opt) => opt.text.toLowerCase() === text.toLowerCase()
  );
  if (isDuplicate) {
    showValidation("Bu seçim artıq mövcuddur.");
    return;
  }

  decision.options.push({
    id: crypto.randomUUID(),
    text
  });

  newOptionInput.value = "";
  saveDecisions();
  render();
});

// Aktiv qərarı tapmaq
function getActiveDecision() {
  return decisions.find((d) => d.id === activeDecisionId) || null;
}

// Təkrar klikin qarşısını alan seçim funksiyası (Idempotent Toggle)
function selectOption(optionId) {
  const decision = getActiveDecision();
  if (!decision) return;

  // Əgər istifadəçi artıq seçilmiş olan eyni seçimə klik etsə,
  // sayğacı ikiqat artırmır — sadəcə həmin seçimi aktiv saxlayır.
  if (decision.selectedOptionId === optionId) {
    return;
  }

  decision.selectedOptionId = optionId;
  saveDecisions();
  render();
}

// Seçimi silmək
function removeOption(optionId) {
  const decision = getActiveDecision();
  if (!decision) return;

  decision.options = decision.options.filter((opt) => opt.id !== optionId);
  if (decision.selectedOptionId === optionId) {
    decision.selectedOptionId = null;
  }
  saveDecisions();
  render();
}

// Ekranı yeniləmək (Render)
function render() {
  // Sol siyahı
  decisionList.innerHTML = "";
  decisions.forEach((decision) => {
    const btn = document.createElement("button");
    btn.className = "decision-item" + (decision.id === activeDecisionId ? " active" : "");
    btn.innerHTML = `
      <span>${escapeHtml(decision.title)}</span>
      <span class="badge">${decision.options.length}</span>
    `;
    btn.addEventListener("click", () => {
      activeDecisionId = decision.id;
      render();
    });
    decisionList.appendChild(btn);
  });

  // Sağ əsas sahə
  const activeDecision = getActiveDecision();
  if (!activeDecision) {
    emptyState.classList.remove("hidden");
    decisionView.classList.add("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  decisionView.classList.remove("hidden");

  activeDecisionTitle.textContent = activeDecision.title;

  const selectedOpt = activeDecision.options.find(
    (o) => o.id === activeDecision.selectedOptionId
  );

  activeDecisionMeta.textContent = `${activeDecision.options.length} seçim` +
    (selectedOpt ? ` · Son seçim: ${selectedOpt.text}` : " · Hələ seçim edilməyib");

  // Seçimlər siyahısı
  optionsList.innerHTML = "";
  if (activeDecision.options.length === 0) {
    optionsList.innerHTML = `<p class="meta-text">Hələ seçim əlavə edilməyib. Yuxarıdan yeni seçim yazın.</p>`;
  } else {
    activeDecision.options.forEach((opt) => {
      const isSelected = activeDecision.selectedOptionId === opt.id;
      const percent = activeDecision.selectedOptionId
        ? isSelected
          ? 100
          : 0
        : 0;

      const card = document.createElement("div");
      card.className = "option-card" + (isSelected ? " selected" : "");
      card.addEventListener("click", () => selectOption(opt.id));

      card.innerHTML = `
        <div class="option-bar" style="width: ${percent}%"></div>
        <div class="option-row">
          <div class="option-title">
            <span>${isSelected ? "●" : "○"}</span>
            <span>${escapeHtml(opt.text)}</span>
          </div>
          <div class="option-stats">
            <span class="option-percent">${percent}%</span>
            <button type="button" class="remove-opt-btn" title="Seçimi sil" aria-label="Seçimi sil">✕</button>
          </div>
        </div>
      `;

      const removeBtn = card.querySelector(".remove-opt-btn");
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeOption(opt.id);
      });

      optionsList.appendChild(card);
    });
  }

  // Nəticə banneri
  if (selectedOpt) {
    resultBanner.textContent = `✓ Nəticə: "${selectedOpt.text}" sizin seçiminizdir`;
    resultBanner.classList.remove("hidden");
  } else {
    resultBanner.classList.add("hidden");
  }
}

// XSS qorunması üçün HTML escape
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Başlat
initTheme();
render();
