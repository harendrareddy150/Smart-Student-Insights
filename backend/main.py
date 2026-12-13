
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import pandas as pd
import mysql.connector
import os

app = FastAPI(title="Smart Student Insights")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Find the trained model
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)

model_path = os.path.join(
    PROJECT_DIR, "models", "performance_model.pkl"
)

model = joblib.load(model_path)


class StudentMarks(BaseModel):
    python: int = Field(ge=0, le=100)
    maths: int = Field(ge=0, le=100)
    ai: int = Field(ge=0, le=100)


# Read database details from environment variables
def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("MYSQL_HOST", "localhost"),
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PASSWORD", ""),
        database=os.getenv(
            "MYSQL_DATABASE", "smart_student_insights"
        ),
        port=int(os.getenv("MYSQL_PORT", "3306")),
        connection_timeout=5
    )


def initialize_database():
    connection = get_db_connection()
    try:
        cursor = connection.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS student_history (
                id INT AUTO_INCREMENT PRIMARY KEY,
                python INT NOT NULL,
                maths INT NOT NULL,
                ai INT NOT NULL,
                average DECIMAL(5,2),
                prediction VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        connection.commit()
        cursor.close()
    finally:
        connection.close()


@app.on_event("startup")
def startup_event():
    try:
        initialize_database()
        print("Database connected successfully.")
    except Exception as error:
        print("Database not configured or unavailable:", error)


@app.get("/")
def home():
    return {
        "message": "Smart Student Insights API is running!"
    }


@app.get("/health")
def health():
    try:
        connection = get_db_connection()
        connection.close()
        return {
            "status": "healthy",
            "database": "connected"
        }
    except Exception:
        return {
            "status": "healthy",
            "database": "disconnected"
        }


@app.post("/predict")
def predict(data: StudentMarks):
    input_data = pd.DataFrame([{
        "Python": data.python,
        "Maths": data.maths,
        "AI": data.ai
    }])

    prediction = str(model.predict(input_data)[0])

    average = (
        data.python + data.maths + data.ai
    ) / 3

    history_saved = False

    try:
        connection = get_db_connection()
        try:
            cursor = connection.cursor()
            cursor.execute("""
                INSERT INTO student_history
                (python, maths, ai, average, prediction)
                VALUES (%s, %s, %s, %s, %s)
            """, (
                data.python,
                data.maths,
                data.ai,
                round(average, 2),
                prediction
            ))
            connection.commit()
            cursor.close()
            history_saved = True
        finally:
            connection.close()

    except Exception as error:
        print("Could not save prediction:", error)

    return {
        "prediction": prediction,
        "average": round(average, 2),
        "history_saved": history_saved
    }


@app.get("/history")
def get_history():
    try:
        connection = get_db_connection()
        try:
            cursor = connection.cursor(dictionary=True)
            cursor.execute("""
                SELECT id, python, maths, ai, average,
                       prediction, created_at
                FROM student_history
                ORDER BY id DESC
            """)
            records = cursor.fetchall()
            cursor.close()
            return records
        finally:
            connection.close()

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail="Prediction history database is unavailable."
        )
