function formatMoneyKzt(value) {
  return `${Math.round(value).toLocaleString("ru-RU")} ₸`;
}

// Extra feature: Live production budget calculator (Owner: Aliya)
function initBudgetCalculator() {
  const calcForm = document.querySelector("#calc-form");
  const tierSelect = document.querySelector("#calc-tier");
  const daysInput = document.querySelector("#calc-days");
  const daysLabel = document.querySelector("#calc-days-output");
  const addonBoxes = document.querySelectorAll(".calc-addon");

  const receiptBase = document.querySelector("#receipt-base");
  const receiptAddons = document.querySelector("#receipt-addons");
  const receiptRush = document.querySelector("#receipt-rush");
  const receiptTotal = document.querySelector("#receipt-total");

  if (!calcForm || !tierSelect || !daysInput || !receiptTotal) {
    return;
  }

  const dailyRates = {
    indie: 450000,
    commercial: 850000,
    cinema: 1350000
  };

  function recalculateBudget() {
    const tierKey = tierSelect.value;
    const ratePerDay = dailyRates[tierKey] || 850000;
    const shootDays = Number(daysInput.value);

    if (daysLabel) {
      daysLabel.textContent = shootDays === 1 ? "1 shoot day" : `${shootDays} shoot days`;
    }

    const productionSubtotal = ratePerDay * shootDays;

    let addonsTotal = 0;
    addonBoxes.forEach((checkbox) => {
      if (checkbox.checked) {
        addonsTotal += Number(checkbox.dataset.cost);
      }
    });

    const rushChoice = calcForm.elements.turnaround.value;
    const basePlusAddons = productionSubtotal + addonsTotal;
    const rushFee = rushChoice === "rush" ? basePlusAddons * 0.2 : 0;
    const grandTotal = basePlusAddons + rushFee;

    receiptBase.textContent = formatMoneyKzt(productionSubtotal);
    receiptAddons.textContent = formatMoneyKzt(addonsTotal);
    receiptRush.textContent = formatMoneyKzt(rushFee);
    receiptTotal.textContent = formatMoneyKzt(grandTotal);
  }

  calcForm.addEventListener("input", recalculateBudget);
  calcForm.addEventListener("change", recalculateBudget);

  recalculateBudget();
}

// Extra feature: Producer FAQ accordion (Owner: Aliya)
function initFaqAccordion() {
  const faqItems = document.querySelectorAll(".accordion-item");

  if (faqItems.length === 0) {
    return;
  }

  faqItems.forEach((item) => {
    const triggerBtn = item.querySelector(".accordion-trigger");
    if (!triggerBtn) {
      return;
    }

    triggerBtn.addEventListener("click", () => {
      const wasOpen = item.classList.contains("open");

      faqItems.forEach((otherItem) => {
        otherItem.classList.remove("open");
        const otherBtn = otherItem.querySelector(".accordion-trigger");
        if (otherBtn) {
          otherBtn.setAttribute("aria-expanded", "false");
        }
      });

      if (!wasOpen) {
        item.classList.add("open");
        triggerBtn.setAttribute("aria-expanded", "true");
      }
    });
  });
}

initBudgetCalculator();
initFaqAccordion();
