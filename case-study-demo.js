// Plays the booking rule on the Farahna case study. An illustration only: it
// sends nothing anywhere. Both languages share it, because every word arrives
// from the page in data-words.
(function () {
  const box = document.querySelector("[data-race]");
  if (!box) return;
  const words = JSON.parse(box.dataset.words);
  const couples = [...box.querySelectorAll("[data-couple]")];
  const status = box.querySelector(".raceStatus");
  const clock = box.querySelector(".raceClock");
  const note = box.querySelector(".raceNote");
  const controls = [...box.querySelectorAll(".raceControls [data-act]")];
  const offered = { free: ["both"], held: ["pay", "wait"], review: ["confirm"], booked: ["reset"] };
  let state = "free";
  let winner = null;
  let left = 0;

  const tick = () => {
    clock.textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0");
  };

  const show = (next, taken, message) => {
    const active = document.activeElement;
    state = next;
    winner = taken;
    box.dataset.state = state;
    status.textContent = words.status[state];
    note.textContent = words.note[message || state];
    couples.forEach((couple, index) => {
      const won = index === winner;
      couple.classList.toggle("isWinner", won);
      couple.classList.toggle("isLoser", winner !== null && !won);
      couple.querySelector("p").textContent = winner === null ? words.idle : words[won ? "won" : "lost"][state];
      couple.querySelector("button").hidden = state !== "free";
    });
    controls.forEach((button) => { button.hidden = !offered[state].includes(button.dataset.act); });
    if (state === "held") left = 1800;
    tick();
    // the pressed button may have just been hidden; keep a keyboard user here
    if (box.contains(active) && active.hidden) controls.find((button) => !button.hidden).focus();
  };

  box.addEventListener("click", (event) => {
    const button = event.target.closest("[data-act]");
    if (!button) return;
    const act = button.dataset.act;
    if (act === "book") show("held", Number(button.closest("[data-couple]").dataset.couple));
    if (act === "both") show("held", Math.random() < 0.5 ? 0 : 1, "both");
    if (act === "pay") show("review", winner);
    if (act === "confirm") show("booked", winner);
    if (act === "wait") show("free", null, "expired");
    if (act === "reset") show("free", null);
  });

  setInterval(() => {
    if (state !== "held") return;
    left -= 1;
    if (left <= 0) show("free", null, "expired");
    else tick();
  }, 1000);

  box.classList.add("isLive");
  show("free", null);
})();
