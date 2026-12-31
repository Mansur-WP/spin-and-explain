
document.addEventListener("DOMContentLoaded", () => {
  // DOM ELEMENTS
  const categorySelect = document.getElementById("categorySelect");
  const reelTrack = document.getElementById("reelTrack");
  const spinButton = document.getElementById("spinButton");
  const spinButtonText = document.getElementById("spinButtonText");
  const spinCounter = document.getElementById("spinCounter");

  const resultPanel = document.getElementById("resultPanel");
  const resultTopic = document.getElementById("resultTopic");
  const resultCategory = document.getElementById("resultCategory");

  const explainedButton = document.getElementById("explainedButton");
  const anotherButton = document.getElementById("anotherButton");

  const timerDisplay = document.getElementById("timerDisplay");
  const timerProgress = document.getElementById("timerProgress");
  const timerStartButton = document.getElementById("timerStartButton");
  const timerResetButton = document.getElementById("timerResetButton");

  const explainedCount = document.getElementById("explainedCount");
  const totalSpins = document.getElementById("totalSpins");
  const streakCount = document.getElementById("streakCount");

  const historyList = document.getElementById("historyList");
  const clearHistoryButton = document.getElementById("clearHistoryButton");
  const toast = document.getElementById("toast");

  // APPLICATION STATE
  const STORAGE_KEY = "spinExplainProgress";

  let isSpinning = false;
  let currentTopic = null;
  let currentCategory = null;
  let currentTopicExplained = false;

  let timerSeconds = 60;
  let timerInterval = null;
  const TIMER_DURATION = 60;

  let progress = {
    explained: 0,
    spins: 0,
    streak: 0,
    history: []
  };

  // LOAD SAVED PROGRESS
  function loadProgress() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        progress = {
          explained: Number(parsed.explained) || 0,
          spins: Number(parsed.spins) || 0,
          streak: Number(parsed.streak) || 0,
          history: Array.isArray(parsed.history)
            ? parsed.history
            : []
        };
      }
    } catch (error) {
      console.error("Could not load saved progress:", error);
    }

    updateStats();
    renderHistory();
  }

  // SAVE PROGRESS
  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.error("Could not save progress:", error);
      showToast("Unable to save progress in this browser.");
    }
  }

  // SHOW TOAST MESSAGE
  let toastTimeout;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 2500);
  }

  // POPULATE CATEGORY DROPDOWN
  function populateCategories() {
    Object.keys(topics).forEach(category => {
      const option = document.createElement("option");

      option.value = category;
      option.textContent = category;

      categorySelect.appendChild(option);
    });
  }

  // GET AVAILABLE TOPICS
  function getAvailableTopics() {
    const selectedCategory = categorySelect.value;

    if (selectedCategory === "all") {
      return Object.entries(topics).flatMap(([category, items]) =>
        items.map(topic => ({
          topic,
          category
        }))
      );
    }

    return (topics[selectedCategory] || []).map(topic => ({
      topic,
      category: selectedCategory
    }));
  }

  // FORMAT TIMER
  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  }

  // UPDATE TIMER DISPLAY
  function updateTimerDisplay() {
    timerDisplay.textContent = formatTime(timerSeconds);

    const percentage = (timerSeconds / TIMER_DURATION) * 100;
    timerProgress.style.width = `${percentage}%`;

    timerStartButton.textContent =
      timerInterval ? "PAUSE" : "START";
  }

  // START OR PAUSE TIMER
  function toggleTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      updateTimerDisplay();
      return;
    }

    if (timerSeconds <= 0) {
      timerSeconds = TIMER_DURATION;
    }

    timerInterval = setInterval(() => {
      timerSeconds--;

      updateTimerDisplay();

      if (timerSeconds <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;

        timerSeconds = 0;
        updateTimerDisplay();

        showToast("Time is up! Great effort.");
      }
    }, 1000);

    updateTimerDisplay();
  }

  // RESET TIMER
  function resetTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    timerSeconds = TIMER_DURATION;
    updateTimerDisplay();
  }

  // UPDATE PROGRESS NUMBERS
  function updateStats() {
    explainedCount.textContent = progress.explained;
    totalSpins.textContent = progress.spins;
    streakCount.textContent = progress.streak;

    spinCounter.textContent =
      `SPIN #${String(progress.spins).padStart(2, "0")}`;
  }

  // ADD TOPIC TO HISTORY
  function addToHistory(topic, category) {
    const entry = {
      topic,
      category,
      explained: false,
      date: new Date().toLocaleDateString()
    };

    progress.history.unshift(entry);

    // Keep only the latest 10 challenges.
    progress.history = progress.history.slice(0, 10);

    renderHistory();
  }

  // DISPLAY HISTORY
  function renderHistory() {
    historyList.innerHTML = "";

    if (progress.history.length === 0) {
      historyList.innerHTML = `
        <p class="empty-history">
          Your challenge history will appear here.
        </p>
      `;
      return;
    }

    progress.history.forEach(item => {
      const row = document.createElement("div");
      row.className = "history-item";

      const details = document.createElement("div");

      const topic = document.createElement("div");
      topic.className = "history-topic";
      topic.textContent = item.topic;

      const category = document.createElement("span");
      category.className = "history-category";
      category.textContent = item.category;

      details.appendChild(topic);
      details.appendChild(category);

      const status = document.createElement("span");
      status.className = "history-status";
      status.textContent = item.explained
        ? "✓ EXPLAINED"
        : "NOT COMPLETED";

      row.appendChild(details);
      row.appendChild(status);

      historyList.appendChild(row);
    });
  }

  // SPIN THE REEL
  async function spin() {
    if (isSpinning) return;

    const availableTopics = getAvailableTopics();

    if (!availableTopics.length) {
      showToast("No topics available in this category.");
      return;
    }

    isSpinning = true;

    spinButton.disabled = true;
    spinButtonText.textContent = "FINDING YOUR TOPIC...";
    spinButton.querySelector(".spin-icon").textContent = "⟳";

    resultPanel.classList.add("hidden");

    const selected = availableTopics[
      Math.floor(Math.random() * availableTopics.length)
    ];

    currentTopic = selected.topic;
    currentCategory = selected.category;
    currentTopicExplained = false;

    try {
      await animateReel(
        reelTrack,
        availableTopics.map(item => item.topic),
        currentTopic
      );

      resultTopic.textContent = currentTopic;
      resultCategory.textContent = currentCategory;

      resultPanel.classList.remove("hidden");

      progress.spins++;

      addToHistory(currentTopic, currentCategory);

      saveProgress();
      updateStats();

      showToast("Your next challenge has arrived!");

      resultPanel.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });

    } catch (error) {
      console.error("Spinner error:", error);
      showToast("The spinner encountered an error. Please try again.");

    } finally {
      isSpinning = false;

      spinButton.disabled = false;
      spinButtonText.textContent = "SPIN FOR A TOPIC";
      spinButton.querySelector(".spin-icon").textContent = "↻";
    }
  }

  // MARK TOPIC AS EXPLAINED
  function markExplained() {
    if (!currentTopic || currentTopicExplained) {
      showToast("You have already completed this topic.");
      return;
    }

    currentTopicExplained = true;

    progress.explained++;
    progress.streak++;

    const historyEntry = progress.history.find(
      item =>
        item.topic === currentTopic &&
        item.category === currentCategory &&
        !item.explained
    );

    if (historyEntry) {
      historyEntry.explained = true;
    }

    saveProgress();
    updateStats();
    renderHistory();

    explainedButton.textContent = "✓ COMPLETED";
    explainedButton.disabled = true;

    showToast("Excellent! Topic completed.");

    resetTimer();
  }

  // CLEAR HISTORY
  function clearHistory() {
    if (progress.history.length === 0) {
      showToast("Your history is already empty.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to clear your challenge history?"
    );

    if (!confirmed) return;

    progress.history = [];

    saveProgress();
    renderHistory();

    showToast("Challenge history cleared.");
  }

  // SPIN BUTTON
  spinButton.addEventListener("click", spin);

  // TRY ANOTHER TOPIC
  anotherButton.addEventListener("click", spin);

  // EXPLAINED BUTTON
  explainedButton.addEventListener("click", markExplained);

  // TIMER BUTTONS
  timerStartButton.addEventListener("click", toggleTimer);
  timerResetButton.addEventListener("click", resetTimer);

  // CLEAR HISTORY
  clearHistoryButton.addEventListener("click", clearHistory);

  // CATEGORY CHANGE
  categorySelect.addEventListener("change", () => {
    resultPanel.classList.add("hidden");
    showToast(
      categorySelect.value === "all"
        ? "Exploring all categories."
        : `Category selected: ${categorySelect.value}`
    );
  });

  // KEYBOARD SHORTCUTS
  document.addEventListener("keydown", event => {
    const target = event.target;

    const isTyping =
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.isContentEditable;

    if (isTyping) return;

    if (event.code === "Space") {
      event.preventDefault();

      if (!isSpinning) {
        spin();
      }
    }

    if (event.code === "Enter") {
      if (event.target.tagName !== "BUTTON") {
        event.preventDefault();
        toggleTimer();
      }
    }
  });

  // INITIALISE APPLICATION
  populateCategories();
  loadProgress();
  updateTimerDisplay();
});
