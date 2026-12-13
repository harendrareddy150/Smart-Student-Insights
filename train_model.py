
import numpy as np
import pandas as pd
import os
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

# Generate sample student data
np.random.seed(42)

data = pd.DataFrame({
    "Python": np.random.randint(35, 101, 300),
    "Maths": np.random.randint(35, 101, 300),
    "AI": np.random.randint(35, 101, 300)
})

# Calculate average marks
average = data.mean(axis=1)

# Create performance categories
data["Performance"] = np.where(
    average >= 85, "Excellent",
    np.where(average >= 70, "Good", "Needs Improvement")
)

# Separate features and target
X = data[["Python", "Maths", "AI"]]
y = data["Performance"]

# Split training and testing data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Create machine learning model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

# Train model
model.fit(X_train, y_train)

# Evaluate model
predictions = model.predict(X_test)
accuracy = accuracy_score(y_test, predictions)

print("MODEL TRAINING COMPLETED")
print("Accuracy:", round(accuracy * 100, 2), "%")

# Save trained model
os.makedirs("models", exist_ok=True)

joblib.dump(model, "models/performance_model.pkl")

# Predict new student performance
new_student = pd.DataFrame(
    [[90, 85, 92]],
    columns=["Python", "Maths", "AI"]
)

result = model.predict(new_student)

print("Predicted Performance:", result[0])
print("Model saved successfully!")
