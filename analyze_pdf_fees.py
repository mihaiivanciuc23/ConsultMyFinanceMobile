
import fitz  # PyMuPDF
import re

def analyze_fees(pdf_path, name):
    try:
        doc = fitz.open(pdf_path)
        text = ""
        for page in doc:
            text += page.get_text()
            
        print(f"--- ANALYZING {name} ---")
        
        # Keywords to look for fees
        keywords = [
            "taxa", "comision", "administrare", "alocare", "rascumparare", 
            "surrender", "management", "cost", "procent", "%"
        ]
        
        # Simple extraction of lines containing keywords
        lines = text.split('\n')
        found_fees = []
        for i, line in enumerate(lines):
            if any(k in line.lower() for k in keywords):
                # Context: line before and after
                context = " ".join(lines[max(0, i-1):min(len(lines), i+2)])
                found_fees.append(context.strip())
                
        # Print top matches (limit to avoid huge output)
        for f in found_fees[:30]:
            print(f)
            
        print("------------------------------------------")
            
    except Exception as e:
        print(f"Error reading {name}: {e}")

analyze_fees("signal_terms.pdf", "SIGNAL IDUNA")
analyze_fees("allianz_terms.pdf", "ALLIANZ TIRIAC")
