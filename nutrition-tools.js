(() => {
  "use strict";
  // Calculations are performed entirely on this page. No network calls or storage.
  const readNumber = (input) => {
    const raw = String(input ?? "").trim()
      .replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632))
      .replace(/٫/g, ".").replace(/٬/g, ",");
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw)) return NaN;
    return Number(raw.replace(/,/g, ""));
  };
  const blank = v => String(v ?? "").trim() === "";
  const fail = (field, message) => { throw Object.assign(new Error(message), { field }); };
  const num = (v, field, min, max, optional = false, integer = false) => {
    if (optional && blank(v[field])) return null;
    const x = readNumber(v[field]);
    if (!Number.isFinite(x) || x < min || x > max || (integer && !Number.isInteger(x))) {
      fail(field, "لطفاً " + (integer ? "عدد صحیح" : "عدد معتبر") + " در محدوده مجاز وارد کنید.");
    }
    return x;
  };
  const clean = (n) => Math.abs(n) < 1e-11 ? 0 : n;
  function tmr(v) {
    const animals = num(v, "animals", 1, 100000, false, true);
    let fresh = 0, dry = 0;
    for (let i = 0; i < 6; i++) {
      const w = "w" + i, dm = "dm" + i;
      if (blank(v[w]) && blank(v[dm])) continue;
      const a = num(v, w, 0, 1e6);
      const b = num(v, dm, 0, 100);
      fresh += a;
      dry += a * b / 100;
    }
    if (!(fresh > 0)) fail("w0", "حداقل یک خوراک با وزن بیشتر از صفر وارد کنید.");
    return { fresh, dry, water: clean(fresh - dry), pct: dry / fresh * 100,
      groupFresh: fresh * animals, groupDry: dry * animals };
  }
  function lamb(v) {
    const initial = num(v, "initial", 0.001, 1e7);
    const final = num(v, "final", 0.001, 1e7);
    const days = num(v, "days", 1, 36500, false, true);
    const intake = num(v, "intake", 0, 1e10, true);
    const cost = num(v, "cost", 0, 1e15, true);
    const gain = clean(final - initial);
    return { gain, adg: gain * 1000 / days,
      fcr: gain > 0 && intake !== null ? intake / gain : null,
      costPerGain: gain > 0 && cost !== null ? cost / gain : null,
      note: gain <= 0 ? "افزایش وزن مثبت ثبت نشده است؛ ضریب تبدیل و هزینه هر کیلو افزایش وزن قابل محاسبه نیست." : "" };
  }
  function compare(v) {
    const a = (num(v, "priceA", 0, 1e12) + num(v, "shipA", 0, 1e12)) /
      (num(v, "dmA", 0.0001, 100) / 100);
    const b = (num(v, "priceB", 0, 1e12) + num(v, "shipB", 0, 1e12)) /
      (num(v, "dmB", 0.0001, 100) / 100);
    const diff = Math.abs(a - b);
    return { a, b, diff, cheaper: diff < 0.01 ? "تقریباً برابر" : a < b ? "الف" : "ب" };
  }
  const methods = { tmr, lamb, compare };
  if (typeof module === "object" && module.exports) module.exports = { readNumber, ...methods };
  if (typeof document === "undefined") return;
  const format = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 4 });
  document.querySelectorAll("[data-nutrition-tool]").forEach(form => {
    const result = form.querySelector(".results");
    const error = form.querySelector(".error");
    const note = form.querySelector("[data-note]");
    const fields = [...form.querySelectorAll("input")];
    const button = form.querySelector("button[type=submit]");
    const clear = () => {
      result.hidden = true;
      error.textContent = "";
      if (note) note.textContent = "";
      fields.forEach(field => field.removeAttribute("aria-invalid"));
    };
    form.addEventListener("input", clear);
    form.addEventListener("submit", event => {
      event.preventDefault();
      clear();
      try {
        const values = Object.fromEntries(fields.map(field => [field.name, field.value]));
        const calculated = methods[form.dataset.nutritionTool](values);
        for (const output of form.querySelectorAll("[data-result]")) {
          const value = calculated[output.dataset.result];
          output.textContent = value === null || value === undefined || (typeof value === "number" && !Number.isFinite(value))
            ? "—" : typeof value === "number" ? format.format(value) : value;
        }
        if (note) note.textContent = calculated.note || "";
        result.hidden = false;
      } catch (e) {
        error.textContent = e.field ? e.message : "محاسبه انجام نشد. ورودی‌ها را بررسی کنید.";
        const field = fields.find(f => f.name === e.field);
        if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); }
      }
    });
    button.disabled = false;
  });
})();
