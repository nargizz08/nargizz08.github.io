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

const revealItems = document.querySelectorAll(
  "main .hero-copy, main .portrait, main .panel, main .page-intro, main .fact, main .project-card, main .note-card, .site-footer .github-link"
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

  revealItems.forEach((item, index) => {
    item.classList.add("scroll-reveal");
    item.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 80}ms`);
    revealObserver.observe(item);
  });
}
