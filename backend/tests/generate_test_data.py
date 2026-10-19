
import pandas as pd
import random
import string
from faker import Faker

# Initialize Faker with the Indian locale
fake = Faker('en_IN')

def generate_pan():
    """Generates a fake Indian PAN (e.g., ABCDE1234F)"""
    letters1 = ''.join(random.choices(string.ascii_uppercase, k=5))
    numbers = ''.join(random.choices(string.digits, k=4))
    letter2 = random.choice(string.ascii_uppercase)
    return f"{letters1}{numbers}{letter2}"

def generate_aadhaar():
    """Generates a fake 12-digit Aadhaar with spaces"""
    p1 = random.randint(2000, 9999)
    p2 = random.randint(1000, 9999)
    p3 = random.randint(1000, 9999)
    return f"{p1} {p2} {p3}"

def generate_test_dataset(num_rows=50):
    data = []
    
    for _ in range(num_rows):
        row = {
            "customer_name": fake.name(),
            "email": fake.email(),
            "phone": fake.phone_number(),
            "pan_number": generate_pan(),
            "aadhaar": generate_aadhaar(),
            "favorite_color": random.choice(["Red", "Blue", "Green", "Yellow"]),
            "age": random.randint(18, 65)
        }
        data.append(row)
        
    df = pd.DataFrame(data)
    # Save the CSV
    df.to_csv("data/large_test_set.csv", index=False)
    print(f"Successfully generated {num_rows} rows in data/large_test_set.csv")

    # Generate Ground Truth Labels (For Evaluation)
    # We know exactly what classes these columns belong to
    ground_truth = [
        {"column": "customer_name", "true_class": "Name"},
        {"column": "email", "true_class": "Email"},
        {"column": "phone", "true_class": "Phone_Number_Indian"},
        {"column": "pan_number", "true_class": "Government_ID_Indian"},
        {"column": "aadhaar", "true_class": "Government_ID_Indian"},
        {"column": "favorite_color", "true_class": "Unknown"},
        {"column": "age", "true_class": "Unknown"}
    ]
    
    pd.DataFrame(ground_truth).to_csv("data/ground_truth.csv", index=False)
    print("Successfully generated data/ground_truth.csv")

if __name__ == "__main__":
    generate_test_dataset(100)