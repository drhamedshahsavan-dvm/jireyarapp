(() => {
  "use strict";
  const form = document.querySelector("[data-fcr]");
  if (!form) return;
  const button = form.querySelector("button");
  const result = form.querySelector("output");
  const error = form.querySelector("[role=alert]");
  const normalize = (value) => {
    const raw = value.trim().replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632))
      .replace(/٫/g, ".").replace(/٬/g, ",");
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw)) return NaN;
    return Number(raw.replaceAll(",", ""));
  };
  button.disabled = false;
  form.addEventListener("input", () => { error.textContent = ""; result.textContent = "—"; });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const feed = normalize(form.elements.namedItem("feed").value);
    const weight = normalize(form.elements.namedItem("weight").value);
    const ratio = feed / weight;
    const valid = feed > 0 && weight > 0 && Number.isFinite(ratio);
    error.textContent = valid ? "" : "برای دان و وزن زنده، عددی بزرگ‌تر از صفر وارد کنید.";
    result.textContent = valid ? new Intl.NumberFormat("fa-IR", { maximumSignificantDigits: 4 }).format(ratio) : "—";
  });
})();
