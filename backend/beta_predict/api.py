from fastapi import FastAPI, UploadFile, File, Form
import subprocess
import json
import tempfile
import os

app = FastAPI()

@app.post("/predict")
async def predict(

    # Demographics
    Age: float = Form(...),
    Menopause: float = Form(...),

    # Tumor markers
    alpha_fetoprotein: float = Form(...),
    CA_125: float = Form(...),
    CA_19_9: float = Form(...),
    CA_72_4: float = Form(...),
    CEA: float = Form(...),
    HE4: float = Form(...),

    # Liver
    albumin: float = Form(...),
    Alkaline_phosphatase: float = Form(...),
    Alanine_aminotransferase: float = Form(...),
    Aspartate_aminotransferase: float = Form(...),

    # Kidney
    creatinine: float = Form(...),
    blood_urea_nitrogen: float = Form(...),

    # Blood
    hemoglobin: float = Form(...),
    platelet_count: float = Form(...),

    # Metabolic
    glucose: float = Form(...),
    Anion_gap: float = Form(...),

    # Images
    tissue_image: UploadFile = File(None),
    ultrasound_image: UploadFile = File(None)
):

    # Collect all biomarker inputs
    data = {
        "Age": Age,
        "Menopause": Menopause,
        "alpha_fetoprotein": alpha_fetoprotein,
        "CA_125": CA_125,
        "CA_19_9": CA_19_9,
        "CA_72_4": CA_72_4,
        "CEA": CEA,
        "HE4": HE4,
        "albumin": albumin,
        "Alkaline_phosphatase": Alkaline_phosphatase,
        "Alanine_aminotransferase": Alanine_aminotransferase,
        "Aspartate_aminotransferase": Aspartate_aminotransferase,
        "creatinine": creatinine,
        "blood_urea_nitrogen": blood_urea_nitrogen,
        "hemoglobin": hemoglobin,
        "platelet_count": platelet_count,
        "glucose": glucose,
        "Anion_gap": Anion_gap
    }

    # Save inputs to temp JSON
    with tempfile.NamedTemporaryFile(delete=False, suffix=".json", mode="w") as f:
        json.dump(data, f)
        temp_json = f.name

    # Call main.py
    result = subprocess.check_output(
        ["python", "main.py", temp_json],
        text=True
    )

    os.remove(temp_json)

    return {
        "prediction": result.strip()
    }