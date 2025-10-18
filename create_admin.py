#!/usr/bin/env python3
"""
Script to create an admin user for the RCM AR Follow-Up Engine
Run this script to create the initial admin user.
"""

from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models import User, Base
from auth import hash_password

# Create tables
Base.metadata.create_all(bind=engine)

def create_admin_user():
    db = SessionLocal()
    
    try:
        # Check if admin already exists
        existing_admin = db.query(User).filter(User.username == "admin").first()
        
        if existing_admin:
            print("Admin user already exists!")
            return
        
        # Create admin user
        admin_user = User(
            username="admin",
            password_hash=hash_password("admin123"),
            full_name="System Administrator",
            role="admin"
        )
        
        db.add(admin_user)
        db.commit()
        
        print("Admin user created successfully!")
        print("Username: admin")
        print("Password: admin123")
        print("Please change the password after first login.")
        
        # Create sample agent users
        sample_agents = [
            ("senioragent", "Senior Agent", "agent"),
            ("escalationteam", "Escalation Team", "agent"),
            ("govspecialist", "Government Specialist", "agent"),
            ("generalagent", "General Agent", "agent")
        ]
        
        for username, full_name, role in sample_agents:
            existing_user = db.query(User).filter(User.username == username).first()
            if not existing_user:
                user = User(
                    username=username,
                    password_hash=hash_password("password123"),
                    full_name=full_name,
                    role=role
                )
                db.add(user)
        
        db.commit()
        print("Sample agent users created with password: password123")
        
    except Exception as e:
        print(f"Error creating admin user: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_admin_user()
