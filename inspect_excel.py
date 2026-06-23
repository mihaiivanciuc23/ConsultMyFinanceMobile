
import pandas as pd
import os

file_path = r'C:\Users\Lenovo\Downloads\Instrumentar v.10.8 (1).xls'

try:
    # Try reading with pandas (requires xlrd for .xls)
    # verifying if we can just list sheets
    xls = pd.ExcelFile(file_path)
    print("Sheets found:", xls.sheet_names)
    
    # Let's try to read the first few rows of each sheet to get a sense of the data
    for sheet in xls.sheet_names:
        print(f"\n--- Sheet: {sheet} ---")
        df = pd.read_excel(xls, sheet_name=sheet, header=None, nrows=10)
        print(df.to_string())
        
except ImportError as e:
    print(f"Missing library: {e}")
except Exception as e:
    print(f"Error reading excel: {e}")
