import pandas as pd
import io
from typing import List, Dict
from datetime import datetime

def categorize_aging_bucket(aging_days: int) -> str:
    """Categorize aging days into buckets"""
    if aging_days <= 30:
        return "0-30"
    elif aging_days <= 60:
        return "31-60"
    elif aging_days <= 90:
        return "61-90"
    elif aging_days <= 120:
        return "91-120"
    else:
        return ">120"

def assign_agent(balance: float, aging_days: int, payer: str) -> str:
    """Auto-assign claims based on business rules"""
    payer_lower = payer.lower()
    
    # Priority 1: Balance > 1000 → SeniorAgent
    if balance > 1000:
        return "SeniorAgent"
    
    # Priority 2: Aging > 90 days → EscalationTeam
    if aging_days > 90:
        return "EscalationTeam"
    
    # Priority 3: Medicare/Medicaid → GovSpecialist
    if "medicare" in payer_lower or "medicaid" in payer_lower:
        return "GovSpecialist"
    
    # Default: GeneralAgent
    return "GeneralAgent"

def find_column_name(df_columns: List[str], possible_names: List[str]) -> str:
    """Find the actual column name from possible variations"""
    df_columns_lower = [col.lower() for col in df_columns]
    
    for possible in possible_names:
        for i, col_lower in enumerate(df_columns_lower):
            if possible.lower() in col_lower or col_lower in possible.lower():
                return df_columns[i]
    
    return ""

def process_csv_data(csv_content: str) -> List[Dict]:
    """Process CSV data and return list of claim dictionaries"""
    try:
        # Read CSV content
        df = pd.read_csv(io.StringIO(csv_content))
        
        # Handle empty DataFrame
        if df.empty:
            raise ValueError("CSV file is empty")
        
        # Map flexible column names to standard names
        column_mappings = {
            "claim_id": ["ClaimID", "Claim ID", "Claim_ID", "claimid", "claim_number", "ClaimNumber"],
            "payer": ["Payer", "PayerName", "Payer Name", "Insurance", "InsuranceName"],
            "balance": ["Balance", "Amount", "Outstanding", "Balance Due", "BalanceDue"],
            "aging_days": ["AgingDays", "Aging Days", "Aging_Days", "Days", "DaysOld", "Age"],
            "status": ["Status", "ClaimStatus", "Claim Status", "State"]
        }
        
        # Find actual column names
        actual_columns = {}
        missing_columns = []
        
        for standard_name, possible_names in column_mappings.items():
            found_column = find_column_name(df.columns.tolist(), possible_names)
            if found_column:
                actual_columns[standard_name] = found_column
            else:
                missing_columns.append(f"{standard_name} (tried: {', '.join(possible_names)})")
        
        if missing_columns:
            available_columns = ", ".join(df.columns.tolist())
            raise ValueError(f"Missing required columns: {'; '.join(missing_columns)}. Available columns: {available_columns}")
        
        # Clean and process data
        claims_data = []
        
        for index, row in df.iterrows():
            try:
                claim_id = str(row[actual_columns["claim_id"]]).strip()
                payer = str(row[actual_columns["payer"]]).strip()
                
                # Clean balance field - remove $, commas, and extra spaces
                balance_str = str(row[actual_columns["balance"]]).strip()
                balance_str = balance_str.replace('$', '').replace(',', '').strip()
                balance = float(balance_str)
                
                # Clean aging days - remove quotes and convert to int
                aging_str = str(row[actual_columns["aging_days"]]).strip()
                aging_str = aging_str.replace('"', '').replace("'", "").strip()
                aging_days = int(aging_str)
                
                status = str(row[actual_columns["status"]]).strip()
                
                # Skip invalid rows
                if not claim_id or not payer or claim_id == 'nan' or payer == 'nan':
                    continue
                
                # Categorize and assign
                aging_bucket = categorize_aging_bucket(aging_days)
                assigned_agent = assign_agent(balance, aging_days, payer)
                
                claim_data = {
                    "claim_id": claim_id,
                    "payer": payer,
                    "balance": balance,
                    "aging_days": aging_days,
                    "status": status,
                    "aging_bucket": aging_bucket,
                    "assigned_agent": assigned_agent,
                    "created_at": datetime.utcnow(),
                    "last_updated": datetime.utcnow()
                }
                
                claims_data.append(claim_data)
                
            except (ValueError, TypeError) as e:
                # Skip invalid rows but continue processing
                continue
        
        if not claims_data:
            raise ValueError("No valid claims found in CSV file")
        
        return claims_data
        
    except Exception as e:
        raise ValueError(f"Error processing CSV: {str(e)}")
