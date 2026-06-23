
import fitz  # PyMuPDF
import sys

def dump_pdf_text(pdf_path, output_path):
    try:
        doc = fitz.open(pdf_path)
        with open(output_path, "w", encoding="utf-8") as f:
            for page in doc:
                f.write(page.get_text())
        print(f"Successfully dumped {pdf_path} to {output_path}")
    except Exception as e:
        print(f"Error reading {pdf_path}: {e}")

dump_pdf_text("signal_terms.pdf", "signal_full.txt")
dump_pdf_text("allianz_terms.pdf", "allianz_full.txt")
