"""
ocr_extract.py
----------------
Pashumitra Standalone OCR & NLP Service
Extracts symptoms, diagnoses, and prescriptions from photographed or scanned
veterinary case sheets and submits them to the Pashumitra REST API.

Usage:
    python ocr_extract.py path/to/case_sheet.jpg --animal-name Ganga --species Cow
"""

import sys
import re
import argparse
import requests
from PIL import Image

try:
    import pytesseract
except ImportError:
    print("[INFO] pytesseract not installed. Install via: pip install pytesseract pillow requests")

API_URL = "http://localhost:5000/api"

SYMPTOM_KEYWORDS = [
    "fever", "loss of appetite", "reduced appetite", "vomiting", "diarrhea",
    "limping", "swelling", "lethargy", "coughing", "itching", "skin lesions",
    "nasal discharge", "weight loss", "mastitis symptoms", "foot sores"
]

DISEASE_KEYWORDS = {
    "mastitis": "Mastitis",
    "mange": "Mange",
    "foot rot": "Foot Rot",
    "fmd": "Foot and Mouth Disease",
    "parasitic": "Parasitic Infection",
    "respiratory": "Respiratory Infection",
    "worm": "Deworming - Routine",
    "pneumonia": "Bovine Pneumonia"
}

MEDICINE_KEYWORDS = [
    "amoxicillin", "ivermectin", "meloxicam", "oxytetracycline", "albendazole", "enrofloxacin"
]

def extract_text(image_path: str) -> str:
    image = Image.open(image_path)
    return pytesseract.image_to_string(image)

def extract_fields(text: str) -> dict:
    lower = text.lower()
    symptoms = [kw.title() for kw in SYMPTOM_KEYWORDS if kw in lower]
    diagnosis = "General Veterinary Examination"
    for kw, label in DISEASE_KEYWORDS.items():
        if kw in lower:
            diagnosis = label
            break
    prescription = [kw.title() for kw in MEDICINE_KEYWORDS if kw in lower]
    return {
        "rawText": text.strip(),
        "symptoms": symptoms,
        "diagnosis": diagnosis,
        "prescription": prescription
    }

def push_to_backend(animal_name: str, species: str, vet_name: str, fields: dict):
    payload = {
        "animalName": animal_name,
        "species": species,
        "vetName": vet_name,
        "rawText": fields["rawText"],
        "symptoms": fields["symptoms"],
        "diagnosis": fields["diagnosis"],
        "prescription": fields["prescription"]
    }
    res = requests.post(f"{API_URL}/cases", json=payload)
    res.raise_for_status()
    return res.json()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Pashumitra OCR Extractor")
    parser.add_argument("image_path", help="Path to scanned case sheet image")
    parser.add_argument("--animal-name", default="Ganga", help="Animal name")
    parser.add_argument("--species", default="Cow", help="Species")
    parser.add_argument("--vet-name", default="Dr. Anjali Singh", help="Attending Vet")
    args = parser.parse_args()

    print(f"Reading image: {args.image_path}...")
    try:
        raw_text = extract_text(args.image_path)
        fields = extract_fields(raw_text)
        print("Extracted fields:", fields)
        result = push_to_backend(args.animal_name, args.species, args.vet_name, fields)
        print("Successfully synced with MongoDB:", result.get("caseSheet", {}).get("_id"))
    except Exception as e:
        print("Extraction error:", e)
