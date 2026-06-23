
import fitz  # PyMuPDF
import sys

def extract_text(pdf_path, name):
    try:
        doc = fitz.open(pdf_path)
        text = ""
        for page in doc:
            text += page.get_text()
        
        print(f"--- {name} Content (First 2000 chars) ---")
        print(text[:2000])
        print("------------------------------------------")
        
        # Save full text for analysis agent to read
        with open(f"{name}_full.txt", "w", encoding="utf-8") as f:
            f.write(text)
            
    except Exception as e:
        print(f"Error reading {name}: {e}")

extract_text("signal_terms.pdf", "signal")
extract_text("allianz_terms.pdf", "allianz")
