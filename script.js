/* ============================================================
   GST Pro Calculator — Script
   ============================================================ */

(function () {
  "use strict";

  // ── DOM References ──────────────────────────────────────────
  const amountInput  = document.getElementById("amount");
  const gstRateInput = document.getElementById("gstRate");
  const calcBtn      = document.getElementById("calcBtn");
  const resetBtn     = document.getElementById("resetBtn");
  const resultsEl    = document.getElementById("results");
  const addGstBtn    = document.getElementById("addGst");
  const removeGstBtn = document.getElementById("removeGst");

  const resBase  = document.getElementById("resBase");
  const resGst   = document.getElementById("resGst");
  const resCgst  = document.getElementById("resCgst");
  const resSgst  = document.getElementById("resSgst");
  const resTotal = document.getElementById("resTotal");
  const totalLabel = document.getElementById("totalLabel");
  const totalSub   = document.getElementById("totalSub");

  // ── State ───────────────────────────────────────────────────
  let mode = "add"; // "add" | "remove"

  // ── Helpers ─────────────────────────────────────────────────
  const fmt = (num) =>
    "₹" + parseFloat(num).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // ── Mode Toggle ─────────────────────────────────────────────
  addGstBtn.addEventListener("click", () => {
    mode = "add";
    addGstBtn.classList.add("active");
    removeGstBtn.classList.remove("active");
    if (resultsEl.classList.contains("visible")) calculate();
  });

  removeGstBtn.addEventListener("click", () => {
    mode = "remove";
    removeGstBtn.classList.add("active");
    addGstBtn.classList.remove("active");
    if (resultsEl.classList.contains("visible")) calculate();
  });

  // ── Quick Rate Buttons ──────────────────────────────────────
  document.querySelectorAll(".qbtn").forEach((btn) => {
    btn.addEventListener("click", () => {
      gstRateInput.value = btn.dataset.val;
      document.querySelectorAll(".qbtn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (resultsEl.classList.contains("visible")) calculate();
    });
  });

  // Sync quick-select highlight when user types manually
  gstRateInput.addEventListener("input", () => {
    const val = gstRateInput.value;
    document.querySelectorAll(".qbtn").forEach((b) => {
      b.classList.toggle("active", b.dataset.val === val);
    });
  });

  // ── Calculate ───────────────────────────────────────────────
  function calculate() {
    const rawAmount = parseFloat(amountInput.value);
    const rawRate   = parseFloat(gstRateInput.value);

    // Validation
    if (isNaN(rawAmount) || rawAmount < 0) {
      shake(amountInput.parentElement);
      return;
    }
    if (isNaN(rawRate) || rawRate < 0 || rawRate > 100) {
      shake(gstRateInput.parentElement);
      return;
    }

    let base, gstAmt, total;

    if (mode === "add") {
      // User enters pre-tax amount; we ADD GST
      base   = rawAmount;
      gstAmt = (base * rawRate) / 100;
      total  = base + gstAmt;
      totalLabel.textContent = "Total Amount (incl. GST)";
      totalSub.textContent   = "Base + GST";
    } else {
      // User enters GST-inclusive amount; we EXTRACT base
      total  = rawAmount;
      base   = total / (1 + rawRate / 100);
      gstAmt = total - base;
      totalLabel.textContent = "Original Amount (excl. GST)";
      totalSub.textContent   = "After removing GST";
    }

    const cgst = gstAmt / 2;
    const sgst = gstAmt / 2;

    // Update DOM
    resBase.textContent  = fmt(base);
    resGst.textContent   = fmt(gstAmt);
    resCgst.textContent  = fmt(cgst);
    resSgst.textContent  = fmt(sgst);
    resTotal.textContent = mode === "add" ? fmt(total) : fmt(base);

    // Show results
    resultsEl.classList.remove("visible");
    void resultsEl.offsetWidth; // force reflow for re-animation
    resultsEl.classList.add("visible");
  }

  // ── Shake animation for invalid inputs ─────────────────────
  function shake(el) {
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "shakeInput 0.4s ease";
    el.addEventListener("animationend", () => { el.style.animation = ""; }, { once: true });

    // Temporarily highlight border red
    el.style.borderColor = "#fb7185";
    el.style.boxShadow   = "0 0 0 3px rgba(251,113,133,0.2)";
    setTimeout(() => {
      el.style.borderColor = "";
      el.style.boxShadow   = "";
    }, 1200);
  }

  // Inject shake keyframes dynamically
  const styleEl = document.createElement("style");
  styleEl.textContent = `
    @keyframes shakeInput {
      0%,100% { transform: translateX(0); }
      20%      { transform: translateX(-6px); }
      40%      { transform: translateX(6px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(styleEl);

  // ── Reset ───────────────────────────────────────────────────
  function reset() {
    amountInput.value  = "";
    gstRateInput.value = "";
    resultsEl.classList.remove("visible");
    document.querySelectorAll(".qbtn").forEach((b) => b.classList.remove("active"));
  }

  // ── Event Listeners ─────────────────────────────────────────
  calcBtn.addEventListener("click", calculate);
  resetBtn.addEventListener("click", reset);

  // Allow Enter key to trigger calculation
  [amountInput, gstRateInput].forEach((input) => {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") calculate();
    });
  });

  // Real-time calculation when both fields have values
  [amountInput, gstRateInput].forEach((input) => {
    input.addEventListener("input", () => {
      if (amountInput.value && gstRateInput.value) {
        calculate();
      }
    });
  });
})();
