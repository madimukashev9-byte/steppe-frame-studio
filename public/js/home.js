// Extra feature: Live countdown timer to annual showreel premiere (Owner: Nurasyl)
function formatTwoDigits(value) {
  return String(value).padStart(2, "0");
}

function initPremiereCountdown() {
  const daysEl = document.querySelector("#cd-days");
  const hoursEl = document.querySelector("#cd-hours");
  const minutesEl = document.querySelector("#cd-minutes");
  const secondsEl = document.querySelector("#cd-seconds");
  const statusEl = document.querySelector("#cd-status");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
    return;
  }

  let targetYear = 2027;
  let premiereDate = new Date(`${targetYear}-05-15T19:00:00+05:00`);

  while (premiereDate.getTime() <= Date.now()) {
    targetYear += 1;
    premiereDate = new Date(`${targetYear}-05-15T19:00:00+05:00`);
  }

  function updateCountdown() {
    const diffMs = premiereDate.getTime() - Date.now();

    if (diffMs <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      if (statusEl) {
        statusEl.textContent = "Screening is live right now in Stage A!";
      }
      return;
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = formatTwoDigits(days);
    hoursEl.textContent = formatTwoDigits(hours);
    minutesEl.textContent = formatTwoDigits(minutes);
    secondsEl.textContent = formatTwoDigits(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

initPremiereCountdown();
