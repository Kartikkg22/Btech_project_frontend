import tensorflow as tf 
from tensorflow import keras
import PIL
import cv2
import pathlib 
import numpy as np
from sklearn.preprocessing import StandardScaler
import pandas as pd
import joblib

# Converts the images into an numpy array
def process_image(image):
    img_buffer  = np.frombuffer(image,dtype=np.uint8)
    img = cv2.imdecode(img_buffer)
    return img/255

def json_to_df(json_data, columns):
    df = pd.DataFrame([json_data])

    for col in columns:
        if col not in df.columns:
            df[col] = np.nan

    df = df[columns]

    return df

def add_missing_flags(df, original_cols):
    for col in original_cols:
        df[col+"_missing"] = df[col].isna().astype(int)
    return df

# Normalizes the clinical data for test
# Check the file clinical-data_columns.md for the order in which data is to be passed in json format
def process_clinical_data(json_data):
    imputer = joblib.load("imputer.pkl")
    columns = joblib.load("columns.pkl")
    df = json_to_df(json_data, columns)

    base_cols = [c for c in columns if not c.endswith("_missing")]
    df = add_missing_flags(df, base_cols)

    df = df[columns]
    df = imputer.transform(df)
    return df


def predict(tissue_img,ultrasound_img,clinical_data):

    # Load the models from the directory trained-models
    tissue_model = keras.models.load_model("../trained_models/ultimate_tissue.keras")
    ultrasound_model = keras.models.load_model("../trained_models/ultimate_ultrasound.keras")
    clinical_model = keras.models.load_model("../trained_models/ultimate_clinical.keras")
    final_model = keras.models.load_model("../trained_models/ultimate_final.keras")

    # Process the data to pass into the trained models
    processed_tissue = process_image(tissue_img)
    processed_ultrasound = process_image(ultrasound_img)
    processed_clinical = process_clinical_data(clinical_data)

    # find the individual prediction of data
    tissue_prediction = tissue_model.predict(processed_tissue[None],verbose=0)
    ultrasound_prediction = ultrasound_model.predict(processed_ultrasound[None],verbose=0)
    clinical_prediction = clinical_model.predict(processed_clinical[None],verbose=0)

    # Create a fused representation of the individual predictions
    fused_input = np.array([tissue_prediction,ultrasound_prediction,clinical_prediction],axis=1)

    # Final Model predicts the ouput

    prediction = final_model.predict(fused_input,verbose=0)
    return prediction