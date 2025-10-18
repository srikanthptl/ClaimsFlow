from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=True)
    password_hash = Column(String(128), nullable=False)
    full_name = Column(String(100), nullable=False)
    role = Column(String(20), nullable=False)  # 'admin', 'lead', or 'agent'
    is_active = Column(Boolean, default=True)
    last_login = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # Relationship to track who created this user
    creator = relationship("User", remote_side=[id], backref="created_users")

class Claim(Base):
    __tablename__ = "claims"
    
    id = Column(Integer, primary_key=True, index=True)
    claim_id = Column(String(50), unique=True, index=True, nullable=False)
    payer = Column(String(100), nullable=False)
    balance = Column(Float, nullable=False)
    aging_days = Column(Integer, nullable=False)
    status = Column(String(50), nullable=False)
    aging_bucket = Column(String(20), nullable=False)  # "0-30", "31-60", etc.
    assigned_agent = Column(String(100), nullable=False)
    remarks = Column(Text, nullable=True)  # Add remarks field
    created_at = Column(DateTime, default=datetime.utcnow)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Ticket(Base):
    __tablename__ = "tickets"
    
    id = Column(Integer, primary_key=True, index=True)
    ticket_number = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    priority = Column(String(20), nullable=False)  # 'low', 'medium', 'high', 'critical'
    status = Column(String(20), nullable=False, default='open')  # 'open', 'in_progress', 'resolved', 'closed'
    category = Column(String(50), nullable=False)  # 'technical', 'billing', 'support', etc.
    assigned_to = Column(String(50), ForeignKey("users.username"), nullable=True)
    assigned_by = Column(String(50), ForeignKey("users.username"), nullable=True)
    created_by = Column(String(50), ForeignKey("users.username"), nullable=False)
    estimated_hours = Column(Float, nullable=True)
    actual_hours = Column(Float, nullable=True)
    due_date = Column(DateTime, nullable=True)
    resolution_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)
    
    # Relationships
    assigned_agent = relationship("User", foreign_keys=[assigned_to], backref="assigned_tickets")
    assigner = relationship("User", foreign_keys=[assigned_by], backref="assigned_by_tickets") 
    creator = relationship("User", foreign_keys=[created_by], backref="created_tickets")
