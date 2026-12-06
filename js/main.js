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

const revealItems = document.querySelectorAll(
  "main .hero-copy, main .portrait, main .panel, main .page-intro, main .fact, main .project-card, main .interest-item, .site-footer .github-link"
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
