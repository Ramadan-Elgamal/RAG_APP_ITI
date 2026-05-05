// ==================== DOM Elements ====================
const queryInput = document.getElementById("queryInput");
const submitBtn = document.getElementById("submitBtn");
const statusIndicator = document.getElementById("statusIndicator");
const statusBadgeText = document.getElementById("statusBadgeText");
const resultsSection = document.getElementById("resultsSection");
const errorSection = document.getElementById("errorSection");
const answerText = document.getElementById("answerText");
const chunksList = document.getElementById("chunksList");
const charCount = document.getElementById("charCount");
const errorText = document.getElementById("errorText");
const spinner = document.querySelector(".button-spinner");

// ==================== Initialize ====================
async function initialize() {
  try {
    const response = await fetch("/api/initialize", {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Failed to initialize RAG system");
    }

    const data = await response.json();
    console.log("Initialization result:", data);

    updateStatus("ready", "Ready");
    submitBtn.disabled = false;
  } catch (error) {
    console.error("Initialization error:", error);
    updateStatus("error", "Failed to initialize");
    showError(error.message);
  }
}

// ==================== Status Update ====================
function updateStatus(status, message) {
  statusIndicator.className = `status-badge ${status}`;
  statusBadgeText.textContent = message;
}

// ==================== Error Handling ====================
function showError(message) {
  errorSection.classList.remove("hidden");
  errorText.textContent = message;
  resultsSection.classList.add("hidden");
}

function hideError() {
  errorSection.classList.add("hidden");
}

// ==================== Submit Query ====================
submitBtn.addEventListener("click", async () => {
  const query = queryInput.value.trim();

  if (!query) {
    showError("Please enter a question");
    return;
  }

  if (query.length > 500) {
    showError("Question is too long (max 500 characters)");
    return;
  }

  await submitQuery(query);
});

// ==================== Submit Query Function ====================
async function submitQuery(query) {
  hideError();
  submitBtn.disabled = true;
  spinner.classList.remove("hidden");

  try {
    const response = await fetch("/api/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to process query");
    }

    displayResults(data);
    hideError();
  } catch (error) {
    console.error("Query error:", error);
    showError(error.message);
  } finally {
    submitBtn.disabled = false;
    spinner.classList.add("hidden");
  }
}

// ==================== Display Results ====================
function displayResults(data) {
  // Display answer
  answerText.innerHTML = escapeHtml(data.answer);

  // Display relevant chunks
  chunksList.innerHTML = "";
  if (data.relevantChunks && data.relevantChunks.length > 0) {
    data.relevantChunks.forEach((chunk, index) => {
      const chunkItem = document.createElement("div");
      chunkItem.className = "chunk-item";
      chunkItem.innerHTML = `
        <div class="chunk-text">
          <strong>Chunk ${index + 1}:</strong> ${escapeHtml(chunk)}
        </div>
      `;
      chunksList.appendChild(chunkItem);
    });
  } else {
    chunksList.innerHTML =
      '<div class="chunk-item"><p>No relevant chunks found</p></div>';
  }

  resultsSection.classList.remove("hidden");
}

// ==================== Escape HTML ====================
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// ==================== Character Count ====================
queryInput.addEventListener("input", () => {
  charCount.textContent = queryInput.value.length;
});

// ==================== Enter Key to Submit ====================
queryInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.ctrlKey) {
    submitBtn.click();
  }
});

// ==================== Initialize on Load ====================
window.addEventListener("DOMContentLoaded", () => {
  initialize();
});

// ==================== Health Check ====================
async function healthCheck() {
  try {
    const response = await fetch("/api/health");
    return response.ok;
  } catch (error) {
    return false;
  }
}

// Check connection every 30 seconds
setInterval(async () => {
  const isHealthy = await healthCheck();
  if (!isHealthy && !statusIndicator.classList.contains("error")) {
    updateStatus("error", "Connection lost");
    submitBtn.disabled = true;
  } else if (isHealthy && statusIndicator.classList.contains("error")) {
    updateStatus("ready", "Reconnected");
    submitBtn.disabled = false;
  }
}, 30000);
