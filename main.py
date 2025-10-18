from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse, StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_
from datetime import datetime, timedelta
import pandas as pd
import io
import csv
import os
from typing import List, Optional
import json

from database import get_db, engine
from models import User, Claim, Ticket, Base
from auth import verify_token, create_access_token, hash_password, verify_password
from csv_processor import process_csv_data, assign_agent, categorize_aging_bucket
from automation_engine import automation_engine
from ticket_assignment_engine import ticket_assignment_engine

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Healthcare RCM AR Follow-Up Engine")
security = HTTPBearer()

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/payer-report", response_class=HTMLResponse)
async def payer_report():
    with open("static/payer_report.html", "r") as file:
        return HTMLResponse(content=file.read(), status_code=200)

@app.get("/payer-strategies", response_class=HTMLResponse)
async def payer_strategies():
    with open("static/payer_strategies.html", "r") as file:
        return HTMLResponse(content=file.read(), status_code=200)

@app.get("/analytics", response_class=HTMLResponse)
async def analytics():
    with open("static/analytics.html", "r") as file:
        return HTMLResponse(content=file.read(), status_code=200)

@app.get("/agent-performance", response_class=HTMLResponse)
async def agent_performance():
    with open("static/agent_performance.html", "r") as file:
        return HTMLResponse(content=file.read(), status_code=200)

@app.get("/burnout-prevention", response_class=HTMLResponse)
async def burnout_prevention():
    with open("static/burnout_prevention.html", "r") as file:
        return HTMLResponse(content=file.read(), status_code=200)

@app.get("/compliance-audit", response_class=HTMLResponse)
async def compliance_audit():
    with open("static/compliance_audit.html", "r") as file:
        return HTMLResponse(content=file.read(), status_code=200)

@app.get("/knowledge-base", response_class=HTMLResponse)
async def knowledge_base():
    with open("static/knowledge_base.html", "r") as file:
        return HTMLResponse(content=file.read(), status_code=200)

@app.get("/workflow-automation", response_class=HTMLResponse)
async def workflow_automation():
    with open("static/workflow_automation.html", "r") as file:
        return HTMLResponse(content=file.read(), status_code=200)

@app.get("/ticket-assignment")
async def ticket_assignment():
    with open("static/ticket_assignment.html", "r") as file:
        return HTMLResponse(content=file.read(), status_code=200)



# Automation Engine API Endpoints
@app.post("/api/automation/assign-claims")
async def assign_claims_automatically(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Smart assignment of claims to agents based on configured rules"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user or user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    try:
        # Get unassigned claims
        claims = db.query(Claim).filter(Claim.assigned_agent.is_(None)).all()
        claims_data = []
        for claim in claims:
            claims_data.append({
                'id': claim.id,
                'claim_number': claim.claim_number,
                'amount': float(claim.amount),
                'aging_days': claim.aging_days,
                'payer': claim.payer,
                'procedure_code': claim.procedure_code or ''
            })
        
        # Perform smart assignment
        result = await automation_engine.smart_assign_claims(claims_data, db)
        
        return {
            "success": True,
            "message": f"Successfully assigned {result['total_assigned']} claims",
            "assignments": result['assignments'],
            "success_rate": result['success_rate']
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/automation/generate-appeal")
async def generate_appeal_letter(
    request: dict,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Generate automated appeal letter"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    try:
        claim_data = {
            'claim_number': request.get('claim_number'),
            'service_date': request.get('service_date'),
            'amount': request.get('amount'),
            'patient_name': request.get('patient_name', 'Patient Name'),
            'provider_name': request.get('provider_name', 'Healthcare Provider'),
            'medical_justification': request.get('notes', 'Service was medically necessary.')
        }
        
        denial_reason = request.get('denial_reason', 'authorization_required')
        
        result = await automation_engine.generate_appeal_letter(claim_data, denial_reason)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/automation/schedule-followups")
async def schedule_followups_automatically(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Schedule follow-up calls based on payer preferences"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    try:
        # Get claims needing follow-up
        claims = db.query(Claim).filter(Claim.status == 'submitted').all()
        claims_data = []
        for claim in claims:
            claims_data.append({
                'id': claim.id,
                'claim_number': claim.claim_number,
                'payer': claim.payer,
                'submission_date': claim.created_at.strftime('%Y-%m-%d'),
                'amount': float(claim.amount),
                'aging_days': claim.aging_days
            })
        
        result = await automation_engine.schedule_followups(claims_data)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/automation/generate-document")
async def generate_document_automatically(
    request: dict,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Generate automated documents (prior auth, appeals, etc.)"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    try:
        template_type = request.get('template_type', 'prior_authorization')
        document_data = request.get('data', {})
        
        result = await automation_engine.generate_document(template_type, document_data)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/automation/metrics")
async def get_automation_metrics(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get automation performance metrics"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    try:
        metrics = await automation_engine.get_automation_metrics()
        return metrics
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/automation/task-queue")
async def get_task_queue(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get current automation task queue"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    try:
        task_queue = await automation_engine.get_task_queue()
        return {"tasks": task_queue}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/automation/add-rule")
async def add_assignment_rule(
    rule_data: dict,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Add new assignment rule"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user or user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    try:
        success = automation_engine.add_assignment_rule(rule_data)
        
        if success:
            return {"success": True, "message": "Assignment rule added successfully"}
        else:
            return {"success": False, "message": "Failed to add assignment rule"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return FileResponse('static/index.html')

@app.get("/sample_claims.csv")
async def download_sample_csv():
    return FileResponse('sample_claims.csv', media_type='text/csv', filename='sample_claims.csv')

@app.get("/requirements-pdf")
async def download_requirements_pdf():
    return FileResponse('AR_Follow_Up_Engine_Requirements.pdf', 
                       media_type='application/pdf', 
                       filename='AR_Follow_Up_Engine_Requirements.pdf')

@app.post("/api/login")
async def login(request: Request):
    data = await request.json()
    username = data.get("username")
    password = data.get("password")
    
    if not username or not password:
        raise HTTPException(status_code=400, detail="Username and password required")
    
    db = next(get_db())
    user = db.query(User).filter(User.username == username).first()
    
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    token = create_access_token({"sub": user.username, "role": user.role})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "username": user.username,
            "role": user.role,
            "full_name": user.full_name
        }
    }

@app.get("/api/me")
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = verify_token(credentials.credentials)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        username = payload.get("sub")
        role = payload.get("role")
        
        if not username:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        db = next(get_db())
        user = db.query(User).filter(User.username == username).first()
        
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        return {
            "username": user.username,
            "role": user.role,
            "full_name": user.full_name
        }
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.post("/api/upload-csv")
async def upload_csv(
    file: UploadFile = File(...),
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    try:
        payload = verify_token(credentials.credentials)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        role = payload.get("role")
        
        if role != "admin":
            raise HTTPException(status_code=403, detail="Only admins can upload CSV files")
        
        if not file.filename or not file.filename.lower().endswith('.csv'):
            raise HTTPException(status_code=400, detail="File must be a CSV")
        
        contents = await file.read()
        
        if not contents:
            raise HTTPException(status_code=400, detail="File is empty")
        
        try:
            # Try UTF-8 first, then fallback to other encodings
            try:
                csv_data = contents.decode('utf-8')
            except UnicodeDecodeError:
                # Try common alternative encodings
                for encoding in ['utf-8-sig', 'latin1', 'cp1252']:
                    try:
                        csv_data = contents.decode(encoding)
                        break
                    except UnicodeDecodeError:
                        continue
                else:
                    raise HTTPException(status_code=400, detail="Unable to decode file. Please ensure it's a valid CSV file with UTF-8 encoding.")
            
            if not csv_data.strip():
                raise HTTPException(status_code=400, detail="CSV file appears to be empty")
                
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error reading file: {str(e)}")
        
        # Process CSV data
        claims_data = process_csv_data(csv_data)
        
        # Save to database with batch processing
        new_claims = 0
        updated_claims = 0
        
        # Process in batches to avoid memory issues
        batch_size = 1000
        for i in range(0, len(claims_data), batch_size):
            batch = claims_data[i:i + batch_size]
            
            for claim_data in batch:
                # Check if claim already exists
                existing_claim = db.query(Claim).filter(Claim.claim_id == claim_data["claim_id"]).first()
                
                if existing_claim:
                    # Update existing claim
                    existing_claim.payer = claim_data["payer"]
                    existing_claim.balance = claim_data["balance"]
                    existing_claim.aging_days = claim_data["aging_days"]
                    existing_claim.status = claim_data["status"]
                    existing_claim.aging_bucket = claim_data["aging_bucket"]
                    existing_claim.assigned_agent = claim_data["assigned_agent"]
                    existing_claim.last_updated = datetime.utcnow()
                    updated_claims += 1
                else:
                    # Create new claim
                    claim = Claim(**claim_data)
                    db.add(claim)
                    new_claims += 1
            
            # Commit each batch
            try:
                db.commit()
            except Exception as e:
                db.rollback()
                # Try individual processing for this batch if batch fails
                for claim_data in batch:
                    try:
                        existing_claim = db.query(Claim).filter(Claim.claim_id == claim_data["claim_id"]).first()
                        if existing_claim:
                            existing_claim.payer = claim_data["payer"]
                            existing_claim.balance = claim_data["balance"]
                            existing_claim.aging_days = claim_data["aging_days"]
                            existing_claim.status = claim_data["status"]
                            existing_claim.aging_bucket = claim_data["aging_bucket"]
                            existing_claim.assigned_agent = claim_data["assigned_agent"]
                            existing_claim.last_updated = datetime.utcnow()
                        else:
                            claim = Claim(**claim_data)
                            db.add(claim)
                        db.commit()
                    except Exception:
                        db.rollback()
                        continue
        
        return {"message": f"Successfully processed {len(claims_data)} claims ({new_claims} new, {updated_claims} updated)"}
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing CSV: {str(e)}")

@app.put("/api/claims/{claim_id}")
async def update_claim(
    claim_id: str, 
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    # Verify token
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    data = await request.json()
    new_status = data.get("status")
    remarks = data.get("remarks")
    
    if not new_status:
        raise HTTPException(status_code=400, detail="Status is required")
    
    # Find the claim
    claim = db.query(Claim).filter(Claim.claim_id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")
    
    # Update the claim
    claim.status = new_status
    if remarks is not None:
        claim.remarks = remarks
    claim.last_updated = datetime.utcnow()
    
    db.commit()
    db.refresh(claim)
    
    return {
        "message": "Claim updated successfully",
        "claim": {
            "claim_id": claim.claim_id,
            "status": claim.status,
            "remarks": claim.remarks,
            "last_updated": claim.last_updated.isoformat()
        }
    }

@app.get("/api/claims")
async def get_claims(
    payer: Optional[str] = None,
    aging_bucket: Optional[str] = None,
    min_balance: Optional[float] = None,
    max_balance: Optional[float] = None,
    assigned_agent: Optional[str] = None,
    priority: Optional[str] = None,
    status: Optional[str] = None,
    page: int = 1,
    per_page: int = 50,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    try:
        payload = verify_token(credentials.credentials)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        username = payload.get("sub")
        role = payload.get("role")
        
        query = db.query(Claim)
        
        # If user is an agent, only show their assigned claims
        if role == "agent":
            query = query.filter(Claim.assigned_agent == username)
        
        # Apply filters
        if payer:
            query = query.filter(Claim.payer.ilike(f"%{payer}%"))
        if aging_bucket:
            query = query.filter(Claim.aging_bucket == aging_bucket)
        if min_balance is not None:
            query = query.filter(Claim.balance >= min_balance)
        if max_balance is not None:
            query = query.filter(Claim.balance <= max_balance)
        if assigned_agent:
            query = query.filter(Claim.assigned_agent.ilike(f"%{assigned_agent}%"))
        if status:
            query = query.filter(Claim.status.ilike(f"%{status}%"))
        
        # Get all claims first for priority calculation and filtering
        all_claims = query.all()
        
        # Check for SLA breaches (claims idle > 5 days)
        current_time = datetime.utcnow()
        
        claims_data = []
        for claim in all_claims:
            days_since_update = (current_time - claim.last_updated).days
            sla_breached = days_since_update > 5
            
            # Determine SLA color based on aging days
            sla_color = "green"  # Default: good (0-30 days)
            if claim.aging_days >= 31 and claim.aging_days <= 60:
                sla_color = "amber"
            elif claim.aging_days >= 61:
                sla_color = "red"
            
            # Check if it's a high-value breach
            is_high_value_breach = sla_breached and claim.balance > 5000
            
            # Calculate AI Priority Score
            priority_score = 0
            priority_level = "LOW"
            
            # High-value claims get priority
            if claim.balance > 10000:
                priority_score += 40
            elif claim.balance > 5000:
                priority_score += 30
            elif claim.balance > 1000:
                priority_score += 20
            else:
                priority_score += 10
            
            # Aging significantly impacts priority
            if claim.aging_days > 120:
                priority_score += 35
            elif claim.aging_days > 90:
                priority_score += 25
            elif claim.aging_days > 60:
                priority_score += 15
            else:
                priority_score += 5
            
            # Payer-specific scoring based on collection difficulty
            difficult_payers = ["OTHER INSURANCE GENERIC", "WORKERS COMP", "SELF PAY"]
            if any(payer in claim.payer.upper() for payer in difficult_payers):
                priority_score += 15
            
            # Government payers get moderate priority
            if "MEDICARE" in claim.payer.upper() or "MEDICAID" in claim.payer.upper():
                priority_score += 10
            
            # Status-based adjustments
            if claim.status == "DENIED":
                priority_score += 20
            elif claim.status == "PENDING":
                priority_score += 15
            
            # SLA breach penalty
            if sla_breached:
                priority_score += 10
            
            # Determine priority level
            if priority_score >= 70:
                priority_level = "CRITICAL"
            elif priority_score >= 50:
                priority_level = "HIGH"
            elif priority_score >= 30:
                priority_level = "MEDIUM"
            else:
                priority_level = "LOW"
            
            claims_data.append({
                "id": claim.id,
                "claim_id": claim.claim_id,
                "payer": claim.payer,
                "balance": claim.balance,
                "aging_days": claim.aging_days,
                "status": claim.status,
                "aging_bucket": claim.aging_bucket,
                "assigned_agent": claim.assigned_agent,
                "created_at": claim.created_at.isoformat(),
                "last_updated": claim.last_updated.isoformat(),
                "remarks": claim.remarks or "",
                "sla_breached": sla_breached,
                "days_since_update": days_since_update,
                "sla_color": sla_color,
                "is_high_value_breach": is_high_value_breach,
                "priority_score": priority_score,
                "priority_level": priority_level
            })
        
        # Sort claims by priority score (highest first)
        claims_data.sort(key=lambda x: x["priority_score"], reverse=True)
        
        # Filter by priority level if specified
        if priority:
            claims_data = [c for c in claims_data if c["priority_level"] == priority]
        
        # Apply pagination to the filtered and sorted data
        total = len(claims_data)
        offset = (page - 1) * per_page
        paginated_claims = claims_data[offset:offset + per_page]
        
        return {
            "claims": paginated_claims,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error fetching claims: {str(e)}")

@app.get("/api/dashboard-stats")
async def get_dashboard_stats(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    try:
        payload = verify_token(credentials.credentials)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        username = payload.get("sub")
        role = payload.get("role")
        
        query = db.query(Claim)
        
        # If user is an agent, only show their assigned claims
        if role == "agent":
            query = query.filter(Claim.assigned_agent == username)
        
        # Status statistics
        status_stats = db.query(
            Claim.status,
            func.count(Claim.id).label('count'),
            func.sum(Claim.balance).label('total_balance')
        ).group_by(Claim.status).order_by(func.count(Claim.id).desc())
        
        if role == "agent":
            status_stats = status_stats.filter(Claim.assigned_agent == username)
        
        status_data = status_stats.limit(10).all()  # Top 10 statuses by volume
        
        # Payer statistics
        payer_stats = db.query(
            Claim.payer,
            func.count(Claim.id).label('count'),
            func.sum(Claim.balance).label('total_balance')
        ).group_by(Claim.payer)
        
        if role == "agent":
            payer_stats = payer_stats.filter(Claim.assigned_agent == username)
        
        payer_data = payer_stats.all()
        
        # Agent assignment statistics (only for admins)
        agent_data = []
        if role == "admin":
            agent_stats = db.query(
                Claim.assigned_agent,
                func.count(Claim.id).label('count'),
                func.sum(Claim.balance).label('total_balance')
            ).group_by(Claim.assigned_agent).all()
            
            agent_data = [
                {
                    "agent": stat.assigned_agent,
                    "count": stat.count,
                    "total_balance": float(stat.total_balance or 0)
                }
                for stat in agent_stats
            ]
        
        # SLA breach counts
        current_time = datetime.utcnow()
        five_days_ago = current_time - timedelta(days=5)
        
        sla_breach_query = query.filter(Claim.last_updated < five_days_ago)
        sla_breaches = sla_breach_query.count()
        
        # High-value SLA breaches (> $5000)
        high_value_breaches = sla_breach_query.filter(Claim.balance > 5000).count()
        
        # Color-coded aging counts
        amber_claims = query.filter(and_(Claim.aging_days >= 31, Claim.aging_days <= 60)).count()
        red_claims = query.filter(Claim.aging_days >= 61).count()
        
        # Total statistics
        total_claims = query.count()
        total_balance = query.with_entities(func.sum(Claim.balance)).scalar() or 0
        
        # Agent statistics for filter dropdown
        agent_list = db.query(
            Claim.assigned_agent,
            func.count(Claim.id).label('count')
        ).filter(Claim.assigned_agent.isnot(None)).group_by(
            Claim.assigned_agent
        ).order_by(func.count(Claim.id).desc()).all()
        
        # Payer statistics for filter dropdown
        payer_list = db.query(
            Claim.payer,
            func.count(Claim.id).label('count')
        ).filter(Claim.payer.isnot(None)).group_by(
            Claim.payer
        ).order_by(func.count(Claim.id).desc()).limit(20).all()
        
        return {
            "status_data": [
                {
                    "status": status.status,
                    "count": status.count,
                    "total_balance": float(status.total_balance or 0)
                }
                for status in status_data
            ],
            "agent_list": [
                {
                    "agent": agent.assigned_agent,
                    "count": agent.count
                }
                for agent in agent_list
            ],
            "payer_list": [
                {
                    "payer": payer.payer,
                    "count": payer.count
                }
                for payer in payer_list
            ],
            "payers": [
                {
                    "payer": payer.payer,
                    "count": payer.count,
                    "total_balance": float(payer.total_balance or 0)
                }
                for payer in payer_data
            ],
            "agents": agent_data,
            "summary": {
                "total_claims": total_claims,
                "total_balance": float(total_balance),
                "sla_breaches": sla_breaches,
                "high_value_breaches": high_value_breaches,
                "amber_claims": amber_claims,
                "red_claims": red_claims
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error fetching dashboard stats: {str(e)}")

@app.get("/api/export-csv")
async def export_csv(
    payer: Optional[str] = None,
    aging_bucket: Optional[str] = None,
    min_balance: Optional[float] = None,
    max_balance: Optional[float] = None,
    assigned_agent: Optional[str] = None,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    try:
        payload = verify_token(credentials.credentials)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        username = payload.get("sub")
        role = payload.get("role")
        
        query = db.query(Claim)
        
        # If user is an agent, only show their assigned claims
        if role == "agent":
            query = query.filter(Claim.assigned_agent == username)
        
        # Apply filters
        if payer:
            query = query.filter(Claim.payer.ilike(f"%{payer}%"))
        if aging_bucket:
            query = query.filter(Claim.aging_bucket == aging_bucket)
        if min_balance is not None:
            query = query.filter(Claim.balance >= min_balance)
        if max_balance is not None:
            query = query.filter(Claim.balance <= max_balance)
        if assigned_agent:
            query = query.filter(Claim.assigned_agent.ilike(f"%{assigned_agent}%"))
        
        claims = query.all()
        
        # Create CSV content
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow([
            'ClaimID', 'Payer', 'Balance', 'AgingDays', 'Status',
            'AgingBucket', 'AssignedAgent', 'CreatedAt', 'LastUpdated'
        ])
        
        # Write data
        for claim in claims:
            writer.writerow([
                claim.claim_id,
                claim.payer,
                claim.balance,
                claim.aging_days,
                claim.status,
                claim.aging_bucket,
                claim.assigned_agent,
                claim.created_at.isoformat(),
                claim.last_updated.isoformat()
            ])
        
        output.seek(0)
        
        # Return CSV as downloadable file
        response = StreamingResponse(
            io.BytesIO(output.getvalue().encode('utf-8')),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=claims_export.csv"}
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error exporting CSV: {str(e)}")

# User Management Endpoints

@app.get("/api/users")
async def get_users(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get all users - Admin only"""
    try:
        payload = verify_token(credentials.credentials)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        user_role = payload.get("role")
        if user_role != "admin":
            raise HTTPException(status_code=403, detail="Admin access required")
        
        users = db.query(User).all()
        return {
            "users": [
                {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "full_name": user.full_name,
                    "role": user.role,
                    "is_active": user.is_active,
                    "created_at": user.created_at.isoformat(),
                    "last_login": user.last_login.isoformat() if user.last_login else None,
                    "created_by": user.created_by
                }
                for user in users
            ]
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error fetching users: {str(e)}")

@app.post("/api/users")
async def create_user(
    user_data: dict,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Create new user - Admin only"""
    try:
        payload = verify_token(credentials.credentials)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        user_role = payload.get("role")
        admin_id = payload.get("user_id")
        if user_role != "admin":
            raise HTTPException(status_code=403, detail="Admin access required")
        
        # Check if username already exists
        existing_user = db.query(User).filter(User.username == user_data["username"]).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Username already exists")
        
        # Check if email already exists (if provided)
        if user_data.get("email"):
            existing_email = db.query(User).filter(User.email == user_data["email"]).first()
            if existing_email:
                raise HTTPException(status_code=400, detail="Email already exists")
        
        # Hash password
        hashed_password = hash_password(user_data["password"])
        
        # Create new user
        new_user = User(
            username=user_data["username"],
            email=user_data.get("email"),
            full_name=user_data["full_name"],
            password_hash=hashed_password,
            role=user_data["role"],
            is_active=user_data.get("is_active", True),
            created_by=admin_id
        )
        
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        return {
            "message": "User created successfully",
            "user": {
                "id": new_user.id,
                "username": new_user.username,
                "email": new_user.email,
                "full_name": new_user.full_name,
                "role": new_user.role,
                "is_active": new_user.is_active
            }
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error creating user: {str(e)}")

@app.put("/api/users/{user_id}")
async def update_user(
    user_id: int,
    user_data: dict,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Update user - Admin only"""
    try:
        payload = verify_token(credentials.credentials)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        user_role = payload.get("role")
        if user_role != "admin":
            raise HTTPException(status_code=403, detail="Admin access required")
        
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Update user fields
        if "username" in user_data:
            # Check username uniqueness
            existing = db.query(User).filter(
                User.username == user_data["username"],
                User.id != user_id
            ).first()
            if existing:
                raise HTTPException(status_code=400, detail="Username already exists")
            user.username = user_data["username"]
        
        if "email" in user_data:
            # Check email uniqueness
            if user_data["email"]:
                existing = db.query(User).filter(
                    User.email == user_data["email"],
                    User.id != user_id
                ).first()
                if existing:
                    raise HTTPException(status_code=400, detail="Email already exists")
            user.email = user_data["email"]
        
        if "full_name" in user_data:
            user.full_name = user_data["full_name"]
        
        if "role" in user_data:
            user.role = user_data["role"]
        
        if "is_active" in user_data:
            user.is_active = user_data["is_active"]
        
        if "password" in user_data and user_data["password"]:
            user.password_hash = hash_password(user_data["password"])
        
        db.commit()
        
        return {
            "message": "User updated successfully",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role,
                "is_active": user.is_active
            }
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error updating user: {str(e)}")

@app.delete("/api/users/{user_id}")
async def delete_user(
    user_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Delete user - Admin only"""
    try:
        payload = verify_token(credentials.credentials)
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        user_role = payload.get("role")
        current_user_id = payload.get("user_id")
        if user_role != "admin":
            raise HTTPException(status_code=403, detail="Admin access required")
        
        # Prevent self-deletion
        if user_id == current_user_id:
            raise HTTPException(status_code=400, detail="Cannot delete your own account")
        
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        db.delete(user)
        db.commit()
        
        return {"message": "User deleted successfully"}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error deleting user: {str(e)}")

@app.get("/srs-document")
async def download_srs_document():
    """Download the Software Requirements Specification document"""
    return FileResponse(
        path="SRS_Document.md",
        filename="Healthcare_RCM_SRS_Document.md",
        media_type="text/markdown"
    )

@app.get("/workflow-diagrams")
async def download_workflow_diagrams():
    """Download the Workflow Diagrams documentation"""
    return FileResponse(
        path="Workflow_Diagrams.md",
        filename="Healthcare_RCM_Workflow_Diagrams.md",
        media_type="text/markdown"
    )

@app.get("/best-practices")
async def download_best_practices():
    """Download the Industry Best Practices document"""
    return FileResponse(
        path="Industry_Best_Practices.md",
        filename="Healthcare_RCM_Industry_Best_Practices.md",
        media_type="text/markdown"
    )

@app.get("/feature-enhancements")
async def download_feature_enhancements():
    """Download the Feature Enhancement Recommendations document"""
    return FileResponse(
        path="Feature_Enhancement_Recommendations.md",
        filename="Healthcare_RCM_Feature_Enhancements.md",
        media_type="text/markdown"
    )

@app.get("/workflow-automation-docs", response_class=StreamingResponse)
async def download_workflow_automation_docs():
    with open("Workflow_Automation_Documentation.md", "r") as file:
        content = file.read()
    
    def generate():
        yield content.encode('utf-8')
    
    return StreamingResponse(
        generate(),
        media_type="text/markdown",
        headers={"Content-Disposition": "attachment; filename=workflow_automation_documentation.md"}
    )

# Ticket Management API Endpoints

@app.get("/api/tickets")
async def get_tickets(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get all tickets - Lead/Admin access"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user_role = payload.get("role")
    username = payload.get("sub")
    
    # Only leads and admins can access ticket management
    if user_role not in ["lead", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied. Lead or Admin role required.")
    
    tickets = db.query(Ticket).order_by(Ticket.created_at.desc()).all()
    
    return [{
        "id": ticket.id,
        "ticket_number": ticket.ticket_number,
        "title": ticket.title,
        "description": ticket.description,
        "priority": ticket.priority,
        "status": ticket.status,
        "category": ticket.category,
        "assigned_to": ticket.assigned_to,
        "assigned_by": ticket.assigned_by,
        "created_by": ticket.created_by,
        "estimated_hours": ticket.estimated_hours,
        "actual_hours": ticket.actual_hours,
        "due_date": ticket.due_date.isoformat() if ticket.due_date else None,
        "resolution_notes": ticket.resolution_notes,
        "created_at": ticket.created_at.isoformat(),
        "updated_at": ticket.updated_at.isoformat(),
        "resolved_at": ticket.resolved_at.isoformat() if ticket.resolved_at else None
    } for ticket in tickets]

@app.post("/api/tickets")
async def create_ticket(
    ticket_data: dict,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Create a new ticket"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    username = payload.get("sub")
    user_role = payload.get("role")
    
    if user_role not in ["lead", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied. Lead or Admin role required.")
    
    # Generate ticket number
    ticket_count = db.query(Ticket).count()
    ticket_number = f"TKT-{datetime.now().year}-{(ticket_count + 1):04d}"
    
    new_ticket = Ticket(
        ticket_number=ticket_number,
        title=ticket_data["title"],
        description=ticket_data["description"],
        priority=ticket_data["priority"],
        category=ticket_data["category"],
        created_by=username,
        estimated_hours=ticket_data.get("estimated_hours"),
        due_date=datetime.fromisoformat(ticket_data["due_date"]) if ticket_data.get("due_date") else None
    )
    
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)
    
    return {
        "success": True,
        "message": "Ticket created successfully",
        "ticket_id": new_ticket.id,
        "ticket_number": new_ticket.ticket_number
    }

@app.post("/api/tickets/{ticket_id}/assign")
async def assign_ticket(
    ticket_id: int,
    assignment_data: dict,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Assign a ticket to an agent"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    username = payload.get("sub")
    user_role = payload.get("role")
    
    if user_role not in ["lead", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied. Lead or Admin role required.")
    
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    # Verify assigned agent exists and is active
    agent = db.query(User).filter(
        User.username == assignment_data["assigned_to"],
        User.role == "agent",
        User.is_active == True
    ).first()
    
    if not agent:
        raise HTTPException(status_code=400, detail="Invalid agent or agent not active")
    
    # Update ticket assignment
    ticket.assigned_to = assignment_data["assigned_to"]
    ticket.assigned_by = username
    ticket.status = "assigned"
    ticket.updated_at = datetime.utcnow()
    
    # Add assignment notes if provided
    if assignment_data.get("notes"):
        ticket.resolution_notes = f"Assignment Notes: {assignment_data['notes']}"
    
    db.commit()
    
    return {
        "success": True,
        "message": f"Ticket assigned to {agent.full_name}",
        "assigned_to": agent.username,
        "ticket_number": ticket.ticket_number
    }

@app.post("/api/tickets/bulk-assign")
async def bulk_assign_tickets(
    assignment_data: dict,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Bulk assign multiple tickets using smart assignment rules"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    username = payload.get("sub")
    user_role = payload.get("role")
    
    if user_role not in ["lead", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied. Lead or Admin role required.")
    
    ticket_ids = assignment_data.get("ticket_ids", [])
    
    if not ticket_ids:
        raise HTTPException(status_code=400, detail="No ticket IDs provided")
    
    # Use the ticket assignment engine for bulk assignment
    result = await ticket_assignment_engine.bulk_assign_tickets(ticket_ids, db, username)
    
    return result

@app.get("/api/tickets/workload")
async def get_agent_workload(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get agent workload distribution"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user_role = payload.get("role")
    if user_role not in ["lead", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied. Lead or Admin role required.")
    
    workload = ticket_assignment_engine.get_agent_workload(db)
    return workload

@app.get("/api/tickets/metrics")
async def get_ticket_metrics(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get ticket assignment metrics"""
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user_role = payload.get("role")
    if user_role not in ["lead", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied. Lead or Admin role required.")
    
    # Calculate metrics
    total_tickets = db.query(Ticket).count()
    pending_assignments = db.query(Ticket).filter(Ticket.assigned_to.is_(None)).count()
    
    today = datetime.now().date()
    assignments_today = db.query(Ticket).filter(
        func.date(Ticket.updated_at) == today,
        Ticket.assigned_to.isnot(None)
    ).count()
    
    # Calculate average response time for resolved tickets
    resolved_tickets = db.query(Ticket).filter(
        Ticket.status == "resolved",
        Ticket.resolved_at.isnot(None)
    ).all()
    
    avg_response_time = 0
    if resolved_tickets:
        total_hours = sum([
            (ticket.resolved_at - ticket.created_at).total_seconds() / 3600
            for ticket in resolved_tickets
            if ticket.resolved_at and ticket.created_at
        ])
        avg_response_time = round(total_hours / len(resolved_tickets), 1)
    
    return {
        "total_tickets": total_tickets,
        "pending_assignments": pending_assignments,
        "assignments_today": assignments_today,
        "avg_response_time": avg_response_time
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
