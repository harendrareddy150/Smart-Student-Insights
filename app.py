
import pandas as pd
import matplotlib.pyplot as plt

# Load dataset
data = pd.read_csv("dataset/students.csv")

# Calculate average
data["Average"] = data[["Python", "Maths", "AI"]].mean(axis=1)

# Assign performance category
def performance(avg):
    if avg >= 85:
        return "Excellent"
    elif avg >= 70:
        return "Good"
    else:
        return "Needs Improvement"

data["Performance"] = data["Average"].apply(performance)

# Display analysis
print("\nSTUDENT PERFORMANCE ANALYSIS")
print(data)

print("\nClass Average:", round(data["Average"].mean(), 2))
print("\nTop Performer:")
print(data.loc[data["Average"].idxmax()])

# Create graph
plt.bar(data["Name"], data["Average"])
plt.xlabel("Students")
plt.ylabel("Average Marks")
plt.title("Student Performance Analysis")
plt.savefig("student_performance.png")
plt.show()
