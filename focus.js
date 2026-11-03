const quoteElement = document.getElementById("quote");
const typingElement = document.getElementById("typing");
const statusElement = document.getElementById("status");

// Pick a random quote
const quote = QUOTES[
  Math.floor(Math.random() * QUOTES.length)
];

// Display quote with individually styled characters
function renderQuote(typed = "") {
  quoteElement.innerHTML = "";

  [...quote].forEach((character, index) => {
    const span = document.createElement("span");

    span.textContent = character;

    if (index < typed.length) {
      if (typed[index] === character) {
        span.classList.add("correct");
      } else {
        span.classList.add("incorrect");
      }
    }

    quoteElement.appendChild(span);
  });
}

renderQuote();

// Prevent pasting
typingElement.addEventListener("paste", (event) => {
  event.preventDefault();
});

// Handle typing
typingElement.addEventListener("input", async () => {
  const typed = typingElement.value;

  renderQuote(typed);

  if (typed === quote) {
    typingElement.disabled = true;

    try {
      const response = await chrome.runtime.sendMessage({
        action: "disableFocus",
        quote: typed
      });

      if (response?.success) {
        statusElement.textContent =
          "✓ This tab is now unlocked. Enjoy your freedom.";

        statusElement.classList.add("success");
      } else {
        throw new Error("Unlock failed");
      }
    } catch (error) {
      statusElement.textContent =
        "Something went wrong. Please try again.";

      typingElement.disabled = false;
    }
  }
});
