(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const code = document.querySelector("[data-tool]").dataset.tool;
  const ref = new URLSearchParams(location.search).get("src");
  const offer = document.querySelector("[data-offer]");
  // Only the route goes to checkout. Form values stay in this document.
  if (["th", "tg", "pin", "web", "article", "share", "yt"].includes(ref)) {
    const url = new URL(offer.href);
    url.searchParams.set("src", ref + "_" + code);
    offer.href = url.href;
  }
  byId("print").onclick = () => window.print();
  byId("copy").onclick = async () => {
    const clean = document.querySelector('link[rel="canonical"]').href + "?src=share";
    try {
      await navigator.clipboard.writeText(clean);
      byId("copied").textContent = "Blank tool link copied.";
    } catch {
      byId("copied").textContent = "Copy this link manually — " + clean;
    }
  };

  if (code === "sleep") {
    const rows = Array.from(document.querySelectorAll(".log tbody tr"));
    const hours = minutes => Math.floor(minutes / 60) + "h " + (minutes % 60) + "m";
    function updateDiary() {
      let total = 0, nights = 0;
      const errors = [];
      rows.forEach((row, index) => {
        const [bed, wake, awake, score] = row.querySelectorAll("input");
        for (const field of [bed, wake]) field.classList.toggle("entered", !!field.value);
        const out = row.querySelector("output");
        const duration = ((wake.valueAsNumber - bed.valueAsNumber) / 60000 + 1440) % 1440;
        const minutes = awake.valueAsNumber || 0;
        let message = "";
        if (!awake.validity.valid || !score.validity.valid) {
          message = "Use whole minutes and a rested score from 1 to 10.";
        } else if (!bed.value || !wake.value) {
          if (bed.value || wake.value || awake.value || score.value) message = "Enter both times.";
        } else if (!duration || minutes >= duration) {
          message = "Check the times and minutes awake.";
        } else {
          total += duration - minutes;
          nights++;
        }
        if (message) errors.push("Day " + (index + 1) + " · " + message);
        row.classList.toggle("invalid", !!message);
        out.textContent = message ? "Check" : duration ? hours(duration - minutes) : "—";
      });
      byId("progress").textContent = nights + " of 10 nights";
      const mean = nights ? "Average sleep · " + hours(Math.round(total / nights)) + ". " : "";
      byId("sleep-result").textContent = mean + (errors[0] || "Blank awake minutes count as zero.");
    }
    document.querySelector(".log").addEventListener("input", updateDiary);
    updateDiary();
  }

  if (code === "groom") {
    const items = Array.from(document.querySelectorAll(".task"));
    function updateRoutine() {
      let active = 0, done = 0;
      for (const item of items) {
        const group = item.dataset.group;
        item.hidden = !!group && !byId(group).checked;
        if (item.hidden) continue;
        active++;
        if (item.querySelector("input").checked) done++;
      }
      byId("progress").textContent = done + " of " + active + " done";
      byId("groom-result").textContent = active === done ? "Routine complete." :
        (active - done) + (active - done === 1 ? " task left." : " tasks left.");
    }
    document.querySelector(".worksheet").addEventListener("change", updateRoutine);
    byId("clear-tasks").onclick = () => {
      for (const item of items) item.querySelector("input").checked = false;
      updateRoutine();
    };
    updateRoutine();
  }

  if (code === "focus") {
    const start = byId("start"), clock = byId("clock"), status = byId("timer-result");
    const choices = document.querySelector(".durations");
    let left, until, interval = null;
    function display() {
      const seconds = Math.ceil(left / 1000);
      clock.textContent = [Math.floor(seconds / 60), seconds % 60]
        .map(n => String(n).padStart(2, "0")).join(":");
    }
    function stop() {
      clearInterval(interval);
      interval = null;
      choices.disabled = false;
    }
    function reset() {
      stop();
      left = Number(choices.querySelector(":checked").value) * 60000;
      display();
      start.textContent = "Start focus";
      status.textContent = "Keep this tab open. The timer finishes silently.";
    }
    function tick() {
      if (interval === null) return;
      left = Math.max(0, until - Date.now());
      display();
      if (!left) {
        stop();
        start.textContent = "Start again";
        status.textContent = "Time’s up. Write down the next step before your break.";
      }
    }
    start.onclick = () => {
      if (interval !== null) {
        tick();
        if (!left) return;
        stop();
        start.textContent = "Resume";
        status.textContent = "Paused. Changing the duration starts a fresh block.";
      } else {
        if (!left) reset();
        choices.disabled = true;
        until = Date.now() + left;
        start.textContent = "Pause";
        status.textContent = "Focus block in progress.";
        interval = setInterval(tick, 250);
      }
    };
    document.addEventListener("visibilitychange", tick);
    choices.onchange = reset;
    byId("reset").onclick = reset;
    reset();
  }
})();
