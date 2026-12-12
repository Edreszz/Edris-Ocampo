(function () {
  const themeStorageKey = "portfolio-theme";
  const accentStorageKey = "portfolio-accent";
  const accents = ["lavender", "ocean", "coral", "mint"];
  const root = document.documentElement;

  function readTheme() {
    try {
      const savedTheme = window.localStorage.getItem(themeStorageKey);
      return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
    } catch (error) {
      console.error("Unable to read the saved theme preference.", error);
      return "dark";
    }
  }

  function readAccent() {
    try {
      const savedAccent = window.localStorage.getItem(accentStorageKey);
      return accents.includes(savedAccent) ? savedAccent : "lavender";
    } catch (error) {
      console.error("Unable to read the saved accent preference.", error);
      return "lavender";
    }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.content = theme === "dark" ? "#252734" : "#ECEEF5";
    }
    const toggle = document.querySelector(".theme-toggle");
    if (toggle) {
      const nextTheme = theme === "dark" ? "light" : "dark";
      toggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
      toggle.setAttribute("aria-pressed", String(theme === "light"));
    }
  }

  function applyAccent(accent) {
    root.dataset.accent = accent;
    document.querySelectorAll(".accent-option").forEach(function (option) {
      const isSelected = option.dataset.accent === accent;
      option.setAttribute("aria-pressed", String(isSelected));
    });
    const status = document.querySelector(".accent-panel__status");
    if (status) {
      status.textContent = `${accent.charAt(0).toUpperCase()}${accent.slice(1)} accent selected`;
    }
  }

  function setupAccentControls() {
    const controls = document.querySelector(".navbar__controls");
    const themeToggle = controls && controls.querySelector(".theme-toggle");
    if (!controls || !themeToggle) return;

    const settings = document.createElement("div");
    settings.className = "accent-settings";

    const trigger = document.createElement("button");
    trigger.className = "icon-button accent-settings__trigger";
    trigger.type = "button";
    trigger.setAttribute("aria-label", "Choose accent color");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", "accent-panel");
    trigger.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h6m4 0h6M4 17h2m4 0h10"/><circle cx="12" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';

    const panel = document.createElement("div");
    panel.className = "accent-panel";
    panel.id = "accent-panel";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "Accent color choices");
    panel.hidden = true;
    panel.innerHTML = `
      <p class="accent-panel__heading">Accent</p>
      <div class="accent-options" role="group" aria-label="Accent color">
        <button class="accent-option accent-option--lavender" type="button" data-accent="lavender" aria-label="Lavender accent" title="Lavender"></button>
        <button class="accent-option accent-option--ocean" type="button" data-accent="ocean" aria-label="Ocean accent" title="Ocean"></button>
        <button class="accent-option accent-option--coral" type="button" data-accent="coral" aria-label="Coral accent" title="Coral"></button>
        <button class="accent-option accent-option--mint" type="button" data-accent="mint" aria-label="Mint accent" title="Mint"></button>
      </div>
      <p class="accent-panel__status" aria-live="polite"></p>
    `;

    settings.appendChild(trigger);
    settings.appendChild(panel);
    controls.appendChild(settings);

    trigger.addEventListener("click", function () {
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isExpanded));
      panel.hidden = isExpanded;
    });

    panel.addEventListener("click", function (event) {
      const option = event.target.closest(".accent-option");
      if (!option) return;
      const accent = option.dataset.accent;
      if (!accents.includes(accent)) return;
      applyAccent(accent);
      try {
        window.localStorage.setItem(accentStorageKey, accent);
      } catch (error) {
        console.error("Unable to save the accent preference.", error);
      }
    });

    document.addEventListener("click", function (event) {
      if (!settings.contains(event.target)) {
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) {
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        trigger.focus();
      }
    });

    applyTheme(root.dataset.theme);
    applyAccent(root.dataset.accent);
  }

  applyTheme(readTheme());
  applyAccent(readAccent());

  document.addEventListener("DOMContentLoaded", function () {
    const toggle = document.querySelector(".theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        try {
          window.localStorage.setItem(themeStorageKey, nextTheme);
        } catch (error) {
          console.error("Unable to save the theme preference.", error);
        }
      });
    }
    setupAccentControls();
  });
})();
