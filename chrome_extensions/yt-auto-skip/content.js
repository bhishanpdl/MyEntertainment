(() => {
  const SELECTORS = [
    ".ytp-skip-ad-button",
    ".ytp-ad-skip-button",
    ".ytp-ad-skip-button-modern",
    ".ytp-ad-skip-button-container button",
    ".ytp-ad-skip-button-slot button",
    "button[id^='skip-button']",
    "button[class*='skip-button']"
  ];

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 &&
           s.display !== "none" && s.visibility !== "hidden" && s.opacity !== "0";
  }

  function realClick(el) {
    const r = el.getBoundingClientRect();
    const opts = {
      bubbles: true, cancelable: true, view: window,
      clientX: r.left + r.width / 2, clientY: r.top + r.height / 2
    };
    ["pointerdown", "mousedown", "pointerup", "mouseup", "click"].forEach((type) => {
      const Ctor = type.startsWith("pointer") ? PointerEvent : MouseEvent;
      el.dispatchEvent(new Ctor(type, opts));
    });
    el.click();
  }

  function clickSkip() {
    for (const sel of SELECTORS) {
      document.querySelectorAll(sel).forEach((btn) => {
        if (isVisible(btn)) {
          console.log("[YT Auto Skip] Clicking:", sel);
          realClick(btn);
        }
      });
    }
  }

  new MutationObserver(clickSkip).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true
  });
  setInterval(clickSkip, 300);
  console.log("[YT Auto Skip] Loaded");
  clickSkip();
})();
