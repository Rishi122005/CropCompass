import io
import pickle
import numpy as np
import pandas as pd
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from keras.models import load_model, Sequential
from PIL import Image

app = FastAPI(title="Crop Compass API")

# Allow requests from our Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with exact Vite origin like "http://localhost:5173"
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Global variables for models
# -----------------------------
crop_model = None
columns = None
disease_model = None

# Model loading inside startup event to prevent blocking / fail gracefully
@app.on_event("startup")
async def load_all_models():
    global crop_model, columns, disease_model
    try:
        crop_model = pickle.load(open("crop_model.pkl","rb"))
        columns = pickle.load(open("columns.pkl","rb"))
        print("✅ Crop model and columns loaded successfully.")
    except Exception as e:
        print(f"⚠️ Error loading crop model: {e}")

    try:
        # Load the Keras model
        # Using a context manager or direct load
        disease_model = load_model("plant_disease_model.h5")
        
        # Sometimes Keras models from older versions need this to make predict() thread safe
        # but generally load_model works fine in FastAPI if we aren't heavily multi-threading.
        print("✅ Disease model loaded successfully.")
    except Exception as e:
        print(f"⚠️ Error loading disease model: {e}")

# -----------------------------
# Disease Classes
# -----------------------------
disease_classes = [
    "Apple___Apple_scab","Apple___Black_rot","Apple___Cedar_apple_rust","Apple___healthy",
    "Blueberry___healthy",
    "Cherry___Powdery_mildew","Cherry___healthy",
    "Corn___Cercospora_leaf_spot","Corn___Common_rust","Corn___Northern_Leaf_Blight","Corn___healthy",
    "Grape___Black_rot","Grape___Esca","Grape___Leaf_blight","Grape___healthy",
    "Orange___Haunglongbing",
    "Peach___Bacterial_spot","Peach___healthy",
    "Pepper_bell___Bacterial_spot","Pepper_bell___healthy",
    "Potato___Early_blight","Potato___Late_blight","Potato___healthy",
    "Raspberry___healthy",
    "Soybean___healthy",
    "Squash___Powdery_mildew",
    "Strawberry___Leaf_scorch","Strawberry___healthy",
    "Tomato___Bacterial_spot","Tomato___Early_blight","Tomato___Late_blight","Tomato___Leaf_Mold",
    "Tomato___Septoria_leaf_spot","Tomato___Spider_mites","Tomato___Target_Spot",
    "Tomato___Yellow_Leaf_Curl_Virus","Tomato___Mosaic_virus","Tomato___healthy"
]

def get_recommendation(disease):
    rec = {
        "Tomato___Early_blight": "Remove infected leaves and apply fungicide.",
        "Tomato___Late_blight": "Apply copper-based fungicide and avoid overhead irrigation.",
        "Potato___Early_blight": "Remove infected plant debris and apply fungicide.",
        "Potato___Late_blight": "Apply copper fungicide and improve drainage.",
        "Tomato___healthy": "Maintain irrigation and regular crop monitoring.",
        "Potato___healthy": "Maintain soil nutrients and pest monitoring."
    }
    return rec.get(disease, "Consult an agricultural expert for specific treatment recommendations based on your local ecosystem.")

# -----------------------------
# Input Schemas
# -----------------------------
class CropRiskRequest(BaseModel):
    insects: int
    crop: int
    soil: int
    pesticide: int
    doses: int
    weeks_used: int
    weeks_quit: int
    season: int

# -----------------------------
# Endpoints
# -----------------------------
@app.get("/")
def read_root():
    return {"status": "ok", "message": "Crop Compass API is running"}

@app.post("/api/predict_crop")
def predict_crop_endpoint(req: CropRiskRequest):
    if crop_model is None or columns is None:
        raise HTTPException(status_code=500, detail="Crop model is not loaded.")
        
    input_dict = {
        "Estimated_Insects_Count": req.insects,
        "Crop_Type": req.crop,
        "Soil_Type": req.soil,
        "Pesticide_Use_Category": req.pesticide,
        "Number_Doses_Week": req.doses,
        "Number_Weeks_Used": req.weeks_used,
        "Number_Weeks_Quit": req.weeks_quit,
        "Season": req.season
    }

    input_df = pd.DataFrame([input_dict])
    input_df = pd.get_dummies(input_df)
    input_df = input_df.reindex(columns=columns, fill_value=0)

    try:
        pred = crop_model.predict(input_df)
        prob = crop_model.predict_proba(input_df)
        
        prob_list = prob.tolist()[0]
        
        healthy_prob = prob_list[0]
        damage_prob = prob_list[1]
        pesticide_damage_prob = prob_list[2]
        
        risk_score = damage_prob + pesticide_damage_prob

        return {
            "prediction": int(pred[0]),
            "probabilities": {
                "healthy": healthy_prob,
                "damage": damage_prob,
                "pesticide_damage": pesticide_damage_prob
            },
            "risk_score": risk_score
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/predict_disease")
async def predict_disease_endpoint(file: UploadFile = File(...)):
    if disease_model is None:
        raise HTTPException(status_code=500, detail="Disease model is not loaded.")
        
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File uploaded is not an image.")

    try:
        # Read image to memory
        contents = await file.read()
        img = Image.open(io.BytesIO(contents))
        
        if img.mode != "RGB":
            img = img.convert("RGB")

        # Preprocess
        img = img.resize((224, 224))
        img_array = np.array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        # Predict
        prediction = disease_model.predict(img_array)
        index = int(np.argmax(prediction[0]))
        confidence = float(np.max(prediction[0]))
        
        disease_name = disease_classes[index]
        recommendation = get_recommendation(disease_name)

        return {
            "disease": disease_name,
            "confidence": confidence,
            "recommendation": recommendation
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image processing failed: {str(e)}")
