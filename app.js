const jokeButton = document.getElementById("jokeButton");
const clearButton = document.getElementById("clearButton");
const statusText = document.getElementById("statusText");
const featuredJoke = document.getElementById("featuredJoke");
const historyList = document.getElementById("historyList");
const jokeCount = document.getElementById("jokeCount");

const jokeHistory = [];
const jokeApiUrl = "https://official-joke-api.appspot.com/random_joke";

function setStatus(message) {
  statusText.textContent = message;
}

function setLoading(isLoading) {
  jokeButton.disabled = isLoading;
  jokeButton.textContent = isLoading ? "Fetching..." : "Get a joke";
}

function renderEmptyState() {
  featuredJoke.className = "featured-joke empty";
  featuredJoke.innerHTML = '<p class="placeholder">Click the button to load your first joke.</p>';
}

function renderJokeCard(target, joke, isFeatured = false) {
  target.className = isFeatured ? "featured-joke" : "history-card";
  target.innerHTML = `
    <p class="joke-setup">${joke.setup}</p>
    <p class="joke-punchline">${joke.punchline}</p>
  `;
}

function renderHistory() {
  historyList.innerHTML = jokeHistory
    .slice()
    .reverse()
    .map(
      (joke, index) => `
        <article class="history-card">
          <span class="history-label">Joke ${jokeHistory.length - index}</span>
          <p class="history-setup">${joke.setup}</p>
          <p class="history-punchline">${joke.punchline}</p>
        </article>
      `
    )
    .join("");

  jokeCount.textContent = `${jokeHistory.length} joke${jokeHistory.length === 1 ? "" : "s"} loaded`;
}

async function fetchJoke() {
  setLoading(true);
  setStatus("Loading a fresh joke...");

  try {
    const response = await fetch(jokeApiUrl, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const joke = await response.json();
    if (!joke || typeof joke.setup !== "string" || typeof joke.punchline !== "string") {
      throw new Error("Invalid joke payload returned by the API");
    }

    jokeHistory.push(joke);
    renderJokeCard(featuredJoke, joke, true);
    renderHistory();
    setStatus("Joke loaded.");
  } catch (error) {
    featuredJoke.className = "featured-joke";
    featuredJoke.innerHTML = `<p class="error">Could not load a joke. ${error.message}</p>`;
    setStatus("Fetch failed.");
  } finally {
    setLoading(false);
  }
}

function clearHistory() {
  jokeHistory.length = 0;
  renderHistory();
  renderEmptyState();
  setStatus("History cleared.");
}

jokeButton.addEventListener("click", fetchJoke);
clearButton.addEventListener("click", clearHistory);

renderEmptyState();
renderHistory();
fetchJoke();
