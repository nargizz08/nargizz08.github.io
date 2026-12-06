const portrait = document.querySelector(".portrait img");

if (portrait) {
  const markEmpty = () => portrait.closest(".portrait")?.classList.add("is-empty");
  const showFrame = () => {
    markEmpty();
    portrait.remove();
  };
  portrait.addEventListener("error", showFrame);
  if (portrait.complete && portrait.naturalWidth === 0) {
    showFrame();
  }
}

const page = document.body.dataset.page;

document.querySelectorAll(".nav-list a").forEach((link) => {
  if (link.dataset.page === page) {
    link.setAttribute("aria-current", "page");
  }
});

const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector(".nav-list");

if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  });
}

document.querySelectorAll(".project-card").forEach((card) => {
  card.addEventListener("click", (event) => {
    if (event.target.closest(".project-watch")) {
      return;
    }

    card.classList.toggle("is-active");
  });
});

const logicResume = document.querySelector("[data-logic-resume]");

if (logicResume) {
  const unlockedGates = new Set();
  const progress = logicResume.querySelector("[data-resume-progress]");
  const output = logicResume.querySelector("[data-gate-output]");
  const outputValue = logicResume.querySelector("[data-output-value]");
  const gateSelect = logicResume.querySelector("[data-gate-select]");
  const completion = logicResume.querySelector("[data-resume-completion]");
  const resetButton = logicResume.querySelector("[data-resume-reset]");
  const hintToggle = logicResume.querySelector("[data-hint-toggle]");

  const renderResumeCards = () => {
    logicResume.querySelectorAll("[data-resume-card]").forEach((card) => {
      const isUnlocked = unlockedGates.has(card.dataset.resumeCard);
      const title = isUnlocked
        ? card.querySelector(".resume-unlocked h3").textContent
        : card.querySelector(".resume-locked .resume-card-kicker").textContent;
      card.classList.toggle("is-unlocked", isUnlocked);
      card.setAttribute("aria-label", `${title}, ${isUnlocked ? "unlocked" : "locked"}`);
      card.querySelector(".resume-locked").hidden = isUnlocked;
      card.querySelector(".resume-unlocked").hidden = !isUnlocked;
    });

    progress.textContent = `${unlockedGates.size}/3 unlocked`;
    if (unlockedGates.size === 3 && completion.hidden) {
      completion.hidden = false;
    }
  };

  const updateGate = () => {
    const inputAControl = logicResume.querySelector('[data-input="a"]');
    const inputBControl = logicResume.querySelector('[data-input="b"]');
    const inputA = inputAControl.getAttribute("aria-checked") === "true";
    const inputB = inputBControl.getAttribute("aria-checked") === "true";
    const selectedGate = gateSelect.value;
    const result = selectedGate === "and"
      ? inputA && inputB
      : selectedGate === "or"
        ? inputA || inputB
        : inputA !== inputB;

    logicResume.querySelector('[data-wire="a"]').classList.toggle("is-active", inputA);
    logicResume.querySelector('[data-wire="b"]').classList.toggle("is-active", inputB);
    logicResume.querySelector('[data-wire="out"]').classList.toggle("is-active", result);
    outputValue.textContent = result ? "1" : "0";
    output.classList.toggle("is-on", result);

    if (result && !unlockedGates.has(selectedGate)) {
      unlockedGates.add(selectedGate);
      renderResumeCards();
    }
  };

  logicResume.querySelectorAll(".logic-switch").forEach((switchControl) => {
    switchControl.addEventListener("click", () => {
      const isOn = switchControl.getAttribute("aria-checked") === "true";
      switchControl.setAttribute("aria-checked", String(!isOn));
      switchControl.querySelector(".switch-value").textContent = isOn ? "0" : "1";
      updateGate();
    });
  });

  gateSelect.addEventListener("change", updateGate);
  hintToggle.addEventListener("click", () => {
    const showHints = hintToggle.getAttribute("aria-expanded") !== "true";
    hintToggle.setAttribute("aria-expanded", String(showHints));
    hintToggle.textContent = showHints ? "Hide hints" : "Need a hint?";
    logicResume.querySelectorAll(".resume-hint").forEach((hint) => {
      hint.hidden = !showHints;
    });
  });

  resetButton.addEventListener("click", () => {
    unlockedGates.clear();
    logicResume.querySelectorAll(".logic-switch").forEach((switchControl) => {
      switchControl.setAttribute("aria-checked", "false");
      switchControl.querySelector(".switch-value").textContent = "0";
    });
    gateSelect.value = "and";
    hintToggle.setAttribute("aria-expanded", "false");
    hintToggle.textContent = "Need a hint?";
    logicResume.querySelectorAll(".resume-hint").forEach((hint) => {
      hint.hidden = true;
    });
    completion.hidden = true;
    renderResumeCards();
    updateGate();
  });

  renderResumeCards();
  updateGate();
}

const revealItems = document.querySelectorAll(
  "main .hero-copy, main .portrait, main .panel, main .page-intro, main .fact, main .project-card, main .interest-item, .site-footer .footer-link"
);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

  let interestIndex = 0;
  revealItems.forEach((item, index) => {
    item.classList.add("scroll-reveal");
    const delay = item.matches(".interest-item")
      ? interestIndex++ * 150
      : Math.min(index % 4, 3) * 80;
    item.style.setProperty("--reveal-delay", `${delay}ms`);
    revealObserver.observe(item);
  });
}
