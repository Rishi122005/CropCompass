import streamlit as st
import numpy as np
import pickle
import pandas as pd
from keras.models import load_model
from PIL import Image

st.set_page_config(page_title="CropCompass AI", layout="wide")

# -----------------------------
# Load Models + Columns
# -----------------------------

crop_model = pickle.load(open("crop_model.pkl","rb"))
columns = pickle.load(open("columns.pkl","rb"))   # IMPORTANT FIX
disease_model = load_model("plant_disease_model.h5")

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

# -----------------------------
# Prediction Functions
# -----------------------------

def predict_crop(insects, crop, soil, pesticide, doses, weeks_used, weeks_quit, season):

    input_dict = {
        "Estimated_Insects_Count": insects,
        "Crop_Type": crop,
        "Soil_Type": soil,
        "Pesticide_Use_Category": pesticide,
        "Number_Doses_Week": doses,
        "Number_Weeks_Used": weeks_used,
        "Number_Weeks_Quit": weeks_quit,
        "Season": season
    }

    input_df = pd.DataFrame([input_dict])
    input_df = pd.get_dummies(input_df)
    input_df = input_df.reindex(columns=columns, fill_value=0)

    pred = crop_model.predict(input_df)
    prob = crop_model.predict_proba(input_df)

    return pred, prob


def predict_disease(img):

    img = img.resize((224,224))   # FIXED SIZE
    img = np.array(img)/255.0
    img = np.expand_dims(img,axis=0)

    prediction = disease_model.predict(img)
    index = int(np.argmax(prediction))

    return disease_classes[index], prediction


def get_recommendation(disease):

    rec = {
        "Tomato___Early_blight": "Remove infected leaves and apply fungicide.",
        "Tomato___Late_blight": "Apply copper-based fungicide and avoid overhead irrigation.",
        "Potato___Early_blight": "Remove infected plant debris and apply fungicide.",
        "Potato___Late_blight": "Apply copper fungicide and improve drainage.",
        "Tomato___healthy": "Maintain irrigation and regular crop monitoring.",
        "Potato___healthy": "Maintain soil nutrients and pest monitoring."
    }

    return rec.get(disease,"Consult agricultural expert.")

# -----------------------------
# UI
# -----------------------------

st.title("🌾 CropCompass AI")
st.caption("AI-powered crop health and disease detection platform")

st.divider()

tab1, tab2 = st.tabs(["📊 Crop Damage Prediction","🔬 Leaf Disease Detection"])

# -----------------------------
# TAB 1
# -----------------------------

with tab1:

    col1, col2 = st.columns(2)

    with col1:

        insects = st.number_input("Estimated Insects Count",0,2000,200)
        crop = st.selectbox("Crop Type",[0,1])
        soil = st.selectbox("Soil Type",[0,1])
        pesticide = st.selectbox("Pesticide Category",[1,2,3])
        doses = st.number_input("Pesticide Doses per Week",0,20,2)
        weeks_used = st.number_input("Weeks Pesticide Used",0,100,10)
        weeks_quit = st.number_input("Weeks Pesticide Quit",0,100,0)
        season = st.selectbox("Season",[1,2,3])

        run_prediction = st.button("Predict Crop Risk")

    if run_prediction:

        pred, prob = predict_crop(insects, crop, soil, pesticide, doses, weeks_used, weeks_quit, season)

        risk = prob[0][1] + prob[0][2]

        st.subheader("Prediction Results")

        c1,c2,c3 = st.columns(3)

        c1.metric("Healthy Probability",f"{prob[0][0]*100:.1f}%")
        c2.metric("Damage Probability",f"{prob[0][1]*100:.1f}%")
        c3.metric("Pesticide Damage",f"{prob[0][2]*100:.1f}%")

        st.progress(float(risk))

        if risk > 0.4:
            st.error("⚠ High crop damage risk detected")
        elif risk > 0.25:
            st.warning("⚠ Moderate crop risk detected")
        else:
            st.success("🌱 Crop appears healthy")

# -----------------------------
# TAB 2
# -----------------------------

with tab2:

    st.subheader("Leaf Disease Detection")

    uploaded = st.file_uploader("Upload Leaf Image", type=["jpg","jpeg","png"])

    if uploaded is not None:

        img = Image.open(uploaded)
        st.image(img, width=400)

        disease, prediction = predict_disease(img)

        st.subheader("Disease Analysis")
        st.success(f"Detected Disease: {disease}")

        confidence = float(np.max(prediction))

        st.metric("AI Confidence",f"{confidence*100:.2f}%")
        st.progress(confidence)

        recommendation = get_recommendation(disease)

        st.info(f"💊 Treatment Recommendation:\n\n{recommendation}")