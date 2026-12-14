// Apply the shared preference before the stylesheet loads, including on the CV.
(() => {
  const root = document.documentElement;
  function read() {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") return saved;
    } catch { /* A blocked store still allows a choice on this page. */ }
    return "system";
  }
  function apply(choice) {
    root.dataset.theme = choice;
    for (const button of document.querySelectorAll("[data-choice]")) {
      button.setAttribute("aria-pressed", String(choice === button.dataset.choice));
    }
  }
  apply(read());
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelector(".themes").hidden = false;
    apply(read());
    for (const button of document.querySelectorAll("[data-choice]")) {
      button.addEventListener("click", () => {
        const choice = button.dataset.choice;
        apply(choice);
        try {
          if (choice === "system") localStorage.removeItem("theme");
          else localStorage.setItem("theme", choice);
        } catch { /* Keep the current selection in memory. */ }
      });
    }
  });
  window.addEventListener("storage", event => {
    if (event.key === "theme" || event.key === null) apply(read());
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) apply(read());
  });
})();
