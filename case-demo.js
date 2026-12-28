const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const activeAnimations = new WeakMap();

function reveal(element, { duration = 240, distance = 5 } = {}) {
  activeAnimations.get(element)?.cancel();
  if (reducedMotion.matches || !element.animate) return;

  activeAnimations.set(element, element.animate(
    [
      { opacity: 0.55, transform: `translateY(${distance}px)` },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration, easing: "ease-out" },
  ));
}

const walkthrough = document.querySelector("[data-walkthrough]");
if (walkthrough) {
  const controls = walkthrough.querySelector(".step-controls");
  const buttons = [...controls.querySelectorAll("[data-step]")];
  const panels = [...walkthrough.querySelectorAll("[data-panel]")];

  function showStep(selected, animate) {
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button === selected));
    }
    for (const panel of panels) {
      panel.hidden = panel.id !== selected.dataset.step;
      if (!panel.hidden && animate) reveal(panel);
    }
  }

  controls.addEventListener("click", (event) => {
    const selected = event.target.closest("[data-step]");
    if (selected && selected.getAttribute("aria-pressed") !== "true") {
      showStep(selected, true);
    }
  });

  showStep(buttons.find((button) => button.getAttribute("aria-pressed") === "true"), false);
  walkthrough.dataset.ready = "";
  controls.hidden = false;
}

const demo = document.querySelector("[data-case-demo]");
if (demo) {
  const { cases, motion } = JSON.parse(demo.querySelector("[data-examples]").textContent);
  const controls = demo.querySelector(".demo-controls");
  const buttons = [...controls.querySelectorAll("[data-example]")];
  const result = demo.querySelector(".demo-result");
  const fields = result.querySelectorAll("[data-field]");

  controls.addEventListener("click", (event) => {
    const selected = event.target.closest("[data-example]");
    if (!selected || selected.getAttribute("aria-pressed") === "true") return;

    const example = cases[selected.dataset.example];
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button === selected));
    }
    for (const field of fields) {
      field.textContent = example[field.dataset.field];
    }
    result.dataset.tone = example.tone;
    reveal(result, motion);
  });

  controls.hidden = false;
}
