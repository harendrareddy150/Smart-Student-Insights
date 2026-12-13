
# Smart Student Insights

Smart Student Insights is a project I developed to understand and predict student academic performance using machine learning.

The main idea behind this project is to make it easier for students to check their performance and identify the subjects where they need to improve.

Users can enter their marks in Python, Mathematics, and Artificial Intelligence. The application predicts their performance, calculates the average, and displays the results through a dashboard.

## What this project does

- Takes marks from students in three subjects.
- Predicts student performance using a trained ML model.
- Calculates the average marks.
- Displays marks using a chart.
- Shows the strongest and weakest subjects.
- Provides basic suggestions for improvement.
- Saves previous predictions in a MySQL database.
- Allows users to download their prediction report.

## Technologies I used

- Python – for backend development and machine learning.
- FastAPI – to connect the frontend with the backend.
- Pandas – for working with student data.
- Scikit-learn – for building the prediction model.
- HTML, CSS and JavaScript – for the dashboard.
- Chart.js – for displaying charts.
- MySQL – for storing prediction history.
- Git and GitHub – for managing the project.

## Project Structure

```text
Smart-Student-Insights/
│
├── backend/
│   └── main.py
│
├── dataset/
│   └── students.csv
│
├── frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── models/
│   └── performance_model.pkl
│
├── app.py
├── train_model.py
├── README.md
└── .gitignore
```

## How to run the project

First, clone the repository:

```bash
git clone https://github.com/harendrareddy150/Smart-Student-Insights.git
```

Install the required Python packages:

```bash
pip install fastapi uvicorn pandas scikit-learn joblib mysql-connector-python
```

Make sure MySQL is running and the database is configured in the backend.

Start the backend:

```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

Open another terminal and start the frontend:

```bash
cd frontend
python -m http.server 5500
```

Open the dashboard in your browser:

http://127.0.0.1:5500

## Why I built this project

I built this project as a way to apply what I have been learning in Python, machine learning, and web development.

While working on it, I got practical experience with building an ML model, connecting it to a backend API, creating a frontend dashboard, and storing data in MySQL.

I am still working on improving the project and adding more features.

## Developer

Harendra Reddy

GitHub: https://github.com/harendrareddy150
