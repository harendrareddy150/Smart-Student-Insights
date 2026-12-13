
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import pandas as pd
import mysql.connector
import os

app = FastAPI(title="Smart Student Insights")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Project paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)

model_path = os.path.join(
    PROJECT_DIR,
    "models",
    "performance_model.pkl"
)

# Load ML model
model = joblib.load(model_path)


# Student input validation
class StudentMarks(BaseModel):
    python: int = Field(ge=0, le=100)
    maths: int = Field(ge=0, le=100)
    ai: int = Field(ge=0, le=100)


# MySQL connection
def get_db_connection():

    return mysql.connector.connect(
        host="localhost",
        user="root",
        password=os.getenv("MYSQL_PASSWORD", "Harendra@1sql"),
        database="smart_student_insights"
    )


# Create table if it doesn't exist
def initialize_database():

    connection = get_db_connection()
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
    connection.close()


@app.on_event("startup")
def startup_event():

    try:
        initialize_database()
        print("MySQL database connected successfully!")

    except mysql.connector.Error as error:
        print("MySQL connection error:", error)


# Home API
@app.get("/")
def home():

    return {
        "message": "Smart Student Insights API is running!"
    }


# Health API
@app.get("/health")
def health():

    try:
        connection = get_db_connection()
        connection.close()

        return {
            "status": "healthy",
            "database": "connected"
        }

    except mysql.connector.Error:
        return {
            "status": "healthy",
            "database": "disconnected"
        }


# Prediction API
@app.post("/predict")
def predict(data: StudentMarks):

    # Prepare input for ML model
    input_data = pd.DataFrame([{
        "Python": data.python,
        "Maths": data.maths,
        "AI": data.ai
    }])

    # Get actual ML prediction
    prediction = model.predict(input_data)
    prediction = str(prediction[0])

    # Calculate average
    average = (
        data.python +
        data.maths +
        data.ai
    ) / 3

    history_saved = False

    # Save prediction to MySQL
    try:

        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO student_history
            (python, maths, ai, average, prediction)
            VALUES (%s, %s, %s, %s, %s)
        """

        values = (
            data.python,
            data.maths,
            data.ai,
            round(average, 2),
            prediction
        )

        cursor.execute(query, values)

        connection.commit()

        history_saved = True

        cursor.close()
        connection.close()

        print("Student prediction saved successfully!")

    except mysql.connector.Error as error:

        print("Database save error:", error)

        try:
            connection.close()
        except Exception:
            pass

    return {
        "prediction": prediction,
        "average": round(average, 2),
        "history_saved": history_saved
    }


# Student history API
@app.get("/history")
def get_history():

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                id,
                python,
                maths,
                ai,
                average,
                prediction,
                created_at
            FROM student_history
            ORDER BY id DESC
        """)

        records = cursor.fetchall()

        cursor.close()
        connection.close()

        return {
            "total_records": len(records),
            "history": records
        }

    except mysql.connector.Error as error:

        raise HTTPException(
            status_code=503,
            detail=f"Database error: {error}"
        )
