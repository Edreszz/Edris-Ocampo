document.addEventListener("DOMContentLoaded", function () {
  if (!document.querySelector(".skip-link") && document.getElementById("main-content")) {
    const skipLink = document.createElement("a");
    skipLink.className = "skip-link";
    skipLink.href = "#main-content";
    skipLink.textContent = "Skip to main content";
    document.body.prepend(skipLink);
  }

  if (window.lucide) {
    window.lucide.createIcons();
  }

  setupWaterCursor();
});

function setupWaterCursor() {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!finePointer.matches || reducedMotion.matches) return;

  const cursor = document.createElement("div");
  cursor.className = "water-cursor";
  cursor.setAttribute("aria-hidden", "true");
  document.body.appendChild(cursor);

  const hoverSelector = [
    "a", "button", "input", "select", "textarea", "summary",
    "[role='button']", "img", ".project-card", ".service-card",
    ".service-detail-card", ".collection-item"
  ].join(", ");
  const rippleTargets = [
    "h1", "h2", ".project-card", ".service-card", ".service-detail-card",
    ".project-card__visual img", ".collection-item", ".home-hero__button",
    ".navbar__link"
  ].join(", ");
  const activeRipples = new Set();
  let targetX = 0;
  let targetY = 0;
  let cursorX = 0;
  let cursorY = 0;
  let hasPosition = false;
  let pointerInside = false;
  let animationFrame = 0;
  let rippleTimer = 0;

  function closestElement(target, selector) {
    const element = target instanceof Element
      ? target
      : target instanceof Node
        ? target.parentElement
        : null;
    return element ? element.closest(selector) : null;
  }

  function updateCursor() {
    cursorX += (targetX - cursorX) * 0.72;
    cursorY += (targetY - cursorY) * 0.72;
    cursor.style.setProperty("--cursor-x", `${cursorX}px`);
    cursor.style.setProperty("--cursor-y", `${cursorY}px`);

    if (Math.abs(targetX - cursorX) > 0.25 || Math.abs(targetY - cursorY) > 0.25) {
      animationFrame = window.requestAnimationFrame(updateCursor);
    } else {
      cursorX = targetX;
      cursorY = targetY;
      cursor.style.setProperty("--cursor-x", `${cursorX}px`);
      cursor.style.setProperty("--cursor-y", `${cursorY}px`);
      animationFrame = 0;
    }
  }

  function scheduleRipple() {
    if (rippleTimer || !pointerInside || document.hidden) return;
    rippleTimer = window.setTimeout(function () {
      rippleTimer = 0;
      emitRipple();
      scheduleRipple();
    }, 5000 + Math.random() * 2000);
  }

  function stopRippleTimer() {
    window.clearTimeout(rippleTimer);
    rippleTimer = 0;
  }

  function reactToRipple(x, y) {
    const reactions = [];
    document.querySelectorAll(rippleTargets).forEach(function (element) {
      if (element.classList.contains("water-ripple-reacting")) return;
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      const distance = Math.hypot(
        bounds.left + bounds.width / 2 - x,
        bounds.top + bounds.height / 2 - y
      );
      if (distance > 230) return;

      reactions.push({
        element: element,
        delay: Math.max(0, (distance - 28) / 190)
      });
    });

    reactions.forEach(function (reaction) {
      const element = reaction.element;
      element.style.setProperty("--water-arrival", `${reaction.delay}s`);
      element.classList.add("water-ripple-reacting");
      element.addEventListener("animationend", function onAnimationEnd(event) {
        if (event.animationName !== "water-content-wave") return;
        element.classList.remove("water-ripple-reacting");
        element.style.removeProperty("--water-arrival");
        element.removeEventListener("animationend", onAnimationEnd);
      });
    });
  }

  function emitRipple() {
    if (!hasPosition || !pointerInside || document.hidden || activeRipples.size >= 2) return;

    const ripple = document.createElement("span");
    ripple.className = "water-ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.setProperty("--ripple-x", `${cursorX}px`);
    ripple.style.setProperty("--ripple-y", `${cursorY}px`);
    ripple.innerHTML = [
      '<span class="water-ripple__wave water-ripple__wave--inner"></span>',
      '<span class="water-ripple__wave water-ripple__wave--middle"></span>',
      '<span class="water-ripple__wave water-ripple__wave--outer"></span>'
    ].join("");

    const outerWave = ripple.querySelector(".water-ripple__wave--outer");
    outerWave.addEventListener("animationend", function () {
      ripple.remove();
      activeRipples.delete(ripple);
    }, { once: true });

    reactToRipple(cursorX, cursorY);
    activeRipples.add(ripple);
    document.body.appendChild(ripple);
  }

  document.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch") return;
    targetX = event.clientX;
    targetY = event.clientY;
    pointerInside = true;
    document.documentElement.classList.add("has-water-cursor");
    cursor.classList.add("is-visible");
    cursor.classList.toggle("is-hovering", Boolean(closestElement(event.target, hoverSelector)));

    if (!hasPosition) {
      cursorX = targetX;
      cursorY = targetY;
      hasPosition = true;
    }
    if (!animationFrame) animationFrame = window.requestAnimationFrame(updateCursor);
    scheduleRipple();
  }, { passive: true });

  window.addEventListener("pointerleave", function () {
    pointerInside = false;
    document.documentElement.classList.remove("has-water-cursor");
    cursor.classList.remove("is-visible", "is-hovering");
    stopRippleTimer();
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopRippleTimer();
      return;
    }
    scheduleRipple();
  });
}
