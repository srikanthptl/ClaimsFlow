#!/usr/bin/env python3
"""
Script to create a sample lead user for the ticket assignment system
"""

from database import get_db, engine
from models import User, Base
from auth import hash_password
from datetime import datetime
import sys

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

def create_lead_user():
    """Create a sample lead user"""
    db = next(get_db())
    
    try:
        # Check if lead user already exists
        existing_lead = db.query(User).filter(User.username == "lead_user").first()
        if existing_lead:
            print("Lead user already exists!")
            return
        
        # Create lead user
        lead_user = User(
            username="lead_user",
            full_name="Lead Manager",
            email="lead@company.com",
            password_hash=hash_password("lead123"),
            role="lead",
            is_active=True,
            created_at=datetime.utcnow()
        )
        
        db.add(lead_user)
        db.commit()
        
        print("✅ Lead user created successfully!")
        print("📧 Username: lead_user")
        print("🔑 Password: lead123")
        print("👤 Role: lead")
        print("📋 Full Name: Lead Manager")
        print("✉️ Email: lead@company.com")
        
    except Exception as e:
        print(f"❌ Error creating lead user: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_lead_user()