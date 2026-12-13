// ============================================
// SMART STUDENT INSIGHTS
// Frontend JavaScript
// ============================================

const API_URL = "http://127.0.0.1:8000/predict";
const HISTORY_URL = "http://127.0.0.1:8000/history";

// HTML Elements
const form = document.getElementById("predictionForm");
const button = document.getElementById("predictButton");
const message = document.getElementById("message");

const pythonInput = document.getElementById("python");
const mathsInput = document.getElementById("maths");
const aiInput = document.getElementById("ai");

const averageStat = document.getElementById("averageStat");
const predictionStat = document.getElementById("predictionStat");
const apiStat = document.getElementById("apiStat");
const apiDescription = document.getElementById("apiDescription");

const resultTitle = document.getElementById("resultTitle");
const resultDescription = document.getElementById("resultDescription");
const resultDetails = document.getElementById("resultDetails");

const historyTableBody = document.getElementById("historyTableBody");
const historyCount = document.getElementById("historyCount");
const refreshHistoryButton = document.getElementById("refreshHistoryButton");

let marksChart = null;
let latestReport = null;

// ============================================
// 1. PREDICTION FORM
// ============================================

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const python = Number(pythonInput.value);
  const maths = Number(mathsInput.value);
  const ai = Number(aiInput.value);

  // Validate marks
  const marks = [python, maths, ai];

  if (marks.some((mark) => !Number.isFinite(mark) || mark < 0 || mark > 100)) {
    showMessage("Please enter marks between 0 and 100.", "error");
    return;
  }

  const average = Number(((python + maths + ai) / 3).toFixed(2));

  // Loading state
  button.disabled = true;
  button.textContent = "Analyzing...";
  showMessage("Connecting to AI prediction engine...", "loading");

  apiStat.textContent = "Working";
  apiDescription.textContent = "Analyzing marks";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        python: python,
        maths: maths,
        ai: ai,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Prediction request failed");
    }

    const result = await response.json();

    const prediction = result.prediction;

    if (!prediction) {
      throw new Error("Prediction was not returned by the server.");
    }

    // Update dashboard
    averageStat.textContent = average.toFixed(2);
    predictionStat.textContent = prediction;

    apiStat.textContent = "Online";
    apiDescription.textContent = "Prediction successful";

    resultTitle.textContent = prediction;
    resultDescription.textContent =
      "Your academic performance has been analyzed successfully.";

    resultDetails.innerHTML = `
            <div class="result-item">
                <span>Python</span>
                <strong>${python}/100</strong>
            </div>

            <div class="result-item">
                <span>Mathematics</span>
                <strong>${maths}/100</strong>
            </div>

            <div class="result-item">
                <span>Artificial Intelligence</span>
                <strong>${ai}/100</strong>
            </div>

            <div class="result-item">
                <span>Average</span>
                <strong>${average}/100</strong>
            </div>
        `;

    // Store report data
    latestReport = {
      python,
      maths,
      ai,
      average,
      prediction,
      date: new Date().toLocaleString(),
    };

    // Update chart and insights
    updateChart(python, maths, ai);
    generateInsights(python, maths, ai, average);

    showMessage("Prediction completed successfully!", "success");

    // Refresh history after prediction is saved
    loadPredictionHistory();
  } catch (error) {
    console.error("Prediction error:", error);

    apiStat.textContent = "Error";
    apiDescription.textContent = "Connection problem";

    resultTitle.textContent = "Prediction unavailable";
    resultDescription.textContent =
      "Unable to connect to the prediction service. Please check whether the backend is running.";

    showMessage("Prediction failed. Check your backend server.", "error");
  } finally {
    button.disabled = false;
    button.innerHTML = "<span>✧</span> Analyze My Performance <span>→</span>";
  }
});

// ============================================
// 2. MESSAGE DISPLAY
// ============================================

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message";

  if (type === "success") {
    message.classList.add("success");
  } else if (type === "error") {
    message.classList.add("error");
  } else {
    message.classList.add("loading");
  }
}

// ============================================
// 3. SUBJECT PERFORMANCE CHART
// ============================================

function updateChart(python, maths, ai) {
  const canvas = document.getElementById("marksChart");

  if (!canvas || typeof Chart === "undefined") {
    console.error("Chart.js or marksChart canvas is unavailable.");
    return;
  }

  if (marksChart) {
    marksChart.destroy();
  }

  marksChart = new Chart(canvas, {
    type: "bar",

    data: {
      labels: ["Python", "Mathematics", "Artificial Intelligence"],

      datasets: [
        {
          label: "Marks",
          data: [python, maths, ai],
          backgroundColor: [
            "rgba(59, 130, 246, 0.8)",
            "rgba(139, 92, 246, 0.8)",
            "rgba(34, 211, 238, 0.8)",
          ],
          borderRadius: 10,
          borderSkipped: false,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          display: false,
        },
      },

      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            stepSize: 20,
            color: "#aab2c5",
          },
          grid: {
            color: "rgba(255,255,255,0.07)",
          },
        },

        x: {
          ticks: {
            color: "#aab2c5",
          },
          grid: {
            display: false,
          },
        },
      },
    },
  });
}

// ============================================
// 4. STUDENT INSIGHTS
// ============================================

function generateInsights(python, maths, ai, average) {
  const subjects = [
    { name: "Python", marks: python },
    { name: "Mathematics", marks: maths },
    { name: "Artificial Intelligence", marks: ai },
  ];

  const strongest = [...subjects].sort((a, b) => b.marks - a.marks)[0];

  const weakest = [...subjects].sort((a, b) => a.marks - b.marks)[0];

  let recommendation;

  if (average >= 85) {
    recommendation =
      "Excellent progress! Continue practicing and challenge yourself with advanced concepts.";
  } else if (average >= 70) {
    recommendation =
      "Good progress! Revise difficult topics and practice more questions.";
  } else if (average >= 50) {
    recommendation =
      "Keep improving. Focus on understanding fundamentals and solving regular practice problems.";
  } else {
    recommendation =
      "Build your fundamentals step by step. Review class topics and practice with simple exercises.";
  }

  const oldInsights = document.getElementById("studentInsights");

  if (oldInsights) {
    oldInsights.remove();
  }

  const insights = document.createElement("section");

  insights.id = "studentInsights";
  insights.className = "panel analytics-panel";

  insights.innerHTML = `
        <div class="panel-heading">
            <div>
                <p class="eyebrow">PERSONALIZED ANALYSIS</p>
                <h2>Your AI Learning Insights</h2>
            </div>
            <span class="result-badge">INSIGHTS</span>
        </div>

        <div class="result-details">
            <div class="result-item">
                <span>Strongest subject</span>
                <strong>${strongest.name} (${strongest.marks})</strong>
            </div>

            <div class="result-item">
                <span>Needs more practice</span>
                <strong>${weakest.name} (${weakest.marks})</strong>
            </div>

            <div class="result-item">
                <span>Overall average</span>
                <strong>${average}/100</strong>
            </div>
        </div>

        <div style="margin-top:20px;">
            <p class="eyebrow">RECOMMENDATION</p>
            <p>${recommendation}</p>
        </div>

        <button
            type="button"
            id="downloadReportButton"
            class="predict-button"
            style="margin-top:20px;"
        >
            ↓ Download Performance Report
        </button>
    `;

  const resultPanel = document.querySelector(".result-panel");

  resultPanel.insertAdjacentElement("afterend", insights);

  document
    .getElementById("downloadReportButton")
    .addEventListener("click", downloadReport);
}

// ============================================
// 5. DOWNLOAD PERFORMANCE REPORT
// ============================================

function downloadReport() {
  if (!latestReport) {
    alert("Please generate a prediction first.");
    return;
  }

  const report = `
SMART STUDENT INSIGHTS
ACADEMIC PERFORMANCE REPORT
================================

Date: ${latestReport.date}

SUBJECT MARKS
--------------------------------
Python: ${latestReport.python}/100
Mathematics: ${latestReport.maths}/100
Artificial Intelligence: ${latestReport.ai}/100

Average: ${latestReport.average}/100

AI MODEL PREDICTION
--------------------------------
${latestReport.prediction}

================================
Generated by Smart Student Insights
Powered by Python, FastAPI and Machine Learning
`;

  const blob = new Blob([report], {
    type: "text/plain",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "Smart_Student_Performance_Report.txt";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// ============================================
// 6. LOAD MYSQL PREDICTION HISTORY
// ============================================

async function loadPredictionHistory() {
  if (!historyTableBody || !historyCount) {
    return;
  }

  historyCount.textContent = "Loading records...";

  try {
    const response = await fetch(HISTORY_URL);

    if (!response.ok) {
      throw new Error("Unable to retrieve history.");
    }

    const records = await response.json();

    historyTableBody.innerHTML = "";

    historyCount.textContent = `${records.length} prediction record(s) saved`;

    if (!Array.isArray(records) || records.length === 0) {
      historyTableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="padding:18px;">
                        No prediction records found. Submit your marks to create one.
                    </td>
                </tr>
            `;
      return;
    }

    records.forEach((record) => {
      const row = document.createElement("tr");

      const date = record.created_at
        ? new Date(record.created_at).toLocaleString()
        : "-";

      const values = [
        record.python,
        record.maths,
        record.ai,
        record.average,
        record.prediction,
        date,
      ];

      values.forEach((value) => {
        const cell = document.createElement("td");

        cell.style.padding = "14px";
        cell.textContent = value ?? "-";

        row.appendChild(cell);
      });

      historyTableBody.appendChild(row);
    });
  } catch (error) {
    console.error("History error:", error);

    historyCount.textContent = "History could not be loaded.";

    historyTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="padding:18px;">
                    Backend connection unavailable. Please check the server.
                </td>
            </tr>
        `;
  }
}

// ============================================
// 7. REFRESH HISTORY BUTTON
// ============================================

if (refreshHistoryButton) {
  refreshHistoryButton.addEventListener("click", loadPredictionHistory);
}

// ============================================
// 8. INITIALIZE DASHBOARD
// ============================================

document.addEventListener("DOMContentLoaded", function () {
  loadPredictionHistory();
});
