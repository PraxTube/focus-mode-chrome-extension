const quotes = [
  "Future you is watching.",
  "One click becomes one hour.",
  "Finish the task first.",
  "Discipline beats motivation.",
  "You know why you installed this."
];

document.getElementById("quote").textContent =
  quotes[Math.floor(Math.random() * quotes.length)];
