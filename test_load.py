import pickle
import pandas as pd
import streamlit as st

def test_load():
    try:
        model = pickle.load(open("diet_model.pkl", "rb"))
        print("Model loaded successfully")
        label_encoder = pickle.load(open("label_encoder.pkl", "rb"))
        print("Label encoder loaded successfully")
        model_features = pickle.load(open("model_features.pkl", "rb"))
        print("Model features loaded successfully")
        food_df = pd.read_csv("pred_food.csv")
        print("Food data loaded successfully")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_load()
