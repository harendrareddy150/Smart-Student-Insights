const API_URL = "https://smart-student-insights.onrender.com";

const form = document.getElementById("predictionForm");
const button = document.getElementById("predictButton");
const message = document.getElementById("message");

let marksChart = null;

// Show messages
function showMessage(text, type = "info") {
  if (!message) return;

  message.textContent = text;
  message.className = `message ${type}`;
}

// Handle student prediction
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  button.disabled = true;
  button.textContent = "Analyzing...";

  showMessage("Analyzing student performance...", "info");

  try {
    const python = Number(document.getElementById("python").value);
    const maths = Number(document.getElementById("maths").value);
    const ai = Number(document.getElementById("ai").value);

    if (
      !Number.isFinite(python) ||
      !Number.isFinite(maths) ||
      !Number.isFinite(ai) ||
      [python, maths, ai].some((mark) => mark < 0 || mark > 100)
    ) {
      throw new Error("Enter valid marks between 0 and 100.");
    }

    const response = await fetch(`${API_URL}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        python: python,
        maths: maths,
        ai: ai,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const result = await response.json();

    console.log("Prediction result:", result);

    showMessage("Prediction completed successfully!", "success");

    // Display prediction result
    const resultContainer = document.getElementById("result");

    if (resultContainer) {
      resultContainer.style.display = "block";
      resultContainer.innerHTML = `
                <h2>Prediction Result</h2>
                <pre>${JSON.stringify(result, null, 2)}</pre>
            `;
    }

    // Update chart if Chart.js and canvas are available
    const chartCanvas = document.getElementById("marksChart");

    if (chartCanvas && typeof Chart !== "undefined") {
      if (marksChart) {
        marksChart.destroy();
      }

      marksChart = new Chart(chartCanvas, {
        type: "bar",
        data: {
          labels: ["Python", "Maths", "AI"],
          datasets: [
            {
              label: "Student Marks",
              data: [python, maths, ai],
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
            },
          },
        },
      });
    }
  } catch (error) {
    console.error("Prediction error:", error);
    showMessage(error.message || "Prediction unavailable.", "error");
  } finally {
    button.disabled = false;
    button.textContent = "Predict Performance";
  }
});
