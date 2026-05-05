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

// File upload elements
const uploadBox = document.getElementById("uploadBox");
const fileInput = document.getElementById("fileInput");
const uploadProgress = document.getElementById("uploadProgress");
const progressFill = document.getElementById("progressFill");
const uploadStatus = document.getElementById("uploadStatus");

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

// ==================== File Upload Handlers ====================
uploadBox.addEventListener("click", () => {
  fileInput.click();
});

fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    uploadFile(file);
  }
});

uploadBox.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadBox.classList.add("dragover");
});

uploadBox.addEventListener("dragleave", () => {
  uploadBox.classList.remove("dragover");
});

uploadBox.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadBox.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (file) {
    uploadFile(file);
  }
});

async function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  uploadProgress.classList.remove("hidden");
  uploadBox.style.display = "none";

  try {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        const percentComplete = (e.loaded / e.total) * 100;
        progressFill.style.width = percentComplete + "%";
        uploadStatus.textContent = `Uploading... ${Math.round(percentComplete)}%`;
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText);
        if (response.success) {
          uploadStatus.textContent = `✓ Successfully uploaded and indexed ${response.fileName}`;
          progressFill.style.width = "100%";

          setTimeout(() => {
            uploadProgress.classList.add("hidden");
            uploadBox.style.display = "block";
            uploadBox.classList.remove("dragover");
            fileInput.value = "";

            updateStatus("ready", "Ready");
            submitBtn.disabled = false;
          }, 2000);

          showNotification(
            `Document uploaded: ${response.fileName}\n${response.chunkCount} chunks created`,
          );
        } else {
          throw new Error(response.error || "Upload failed");
        }
      } else {
        throw new Error("Upload failed");
      }
    });

    xhr.addEventListener("error", () => {
      throw new Error("Upload error");
    });

    xhr.open("POST", "/api/upload");
    xhr.send(formData);
  } catch (error) {
    console.error("Upload error:", error);
    uploadProgress.classList.add("hidden");
    uploadBox.style.display = "block";
    showError(`Upload failed: ${error.message}`);
  }
}

function showNotification(message) {
  // Create a temporary notification
  const notification = document.createElement("div");
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: #e8f5e9;
    color: #2ca02c;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    font-size: 14px;
    z-index: 1000;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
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
