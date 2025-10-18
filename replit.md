# Healthcare RCM AR Follow-Up Engine

## Overview

This project is a Healthcare Revenue Cycle Management (RCM) Accounts Receivable (AR) Follow-Up Engine. Built with FastAPI and vanilla JavaScript, its primary purpose is to help healthcare organizations manage and track outstanding insurance claims. It automates claim categorization into aging buckets, assigns them to agents based on business rules, and provides a web-based dashboard for claim management, data visualization, and CSV import. The system aims to streamline AR processes, improve collection efficiency, and offer robust analytics for strategic decision-making in healthcare finance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The frontend uses Vanilla JavaScript with Bootstrap 5 and Font Awesome for a responsive, professional, and accessible design. A single-page application (SPA) architecture ensures a smooth user experience. Data visualization relies on Chart.js for interactive dashboards displaying aging bucket and payer distribution charts. The system incorporates a healthcare professional color palette using industry-standard colors (red for critical, amber for caution, blue for trust, green for safe) and a theme switcher with 7 predefined themes and a custom theme creator for personalized user interfaces. Module navigation is presented as a horizontal grid with hover animations. Enhanced navigation includes intelligent breadcrumb trails, comprehensive keyboard shortcuts (Alt+D for Dashboard, Alt+T for Tickets, etc.), floating action buttons for quick access, recently viewed items tracking, global search functionality, and workflow progress indicators for multi-step processes.

### Technical Implementations
The backend is a FastAPI RESTful API, utilizing Python 3.x. Authentication is JWT-based with bcrypt for password hashing and role-based access control (Admin, Lead, Agent). Data storage is managed via PostgreSQL with SQLAlchemy ORM. Key features include Pandas-based CSV processing for flexible data import, automated smart claim prioritization (Critical, High, Medium, Low) based on value, aging, and payer difficulty, and a comprehensive multi-user management system. The system also includes an agent-specific performance module, a predictive burnout prevention dashboard, a compliance audit dashboard, and an interactive knowledge base with personal bookmarking and interactive tools. An advanced workflow automation engine powers smart task assignment, automated appeals generation, and intelligent follow-up scheduling. A robust ticket assignment system facilitates lead-to-agent workflows with smart assignment engines and multi-role access control.

### Feature Specifications
The engine categorizes claims into standard aging buckets (0-30, 31-60, 61-90, 91-120, >120 days) and assigns them based on business rules (e.g., high-value claims to Senior Agents, aged claims to Escalation Team). It supports inline editing of claim status, remarks, and provides real-time updates. Enhanced SLA tracking includes color-coded aging alerts and high-value breach detection. The system provides comprehensive documentation accessible from the portal, including SRS, workflow diagrams, and best practices. The Knowledge Base now includes comprehensive HIPAA Information Security Training Materials with six interactive modules covering all security requirements, including PHI data classification, access controls, audit compliance, incident response procedures, and encryption standards. 

## External Dependencies

### Core Framework Dependencies
- **FastAPI**: Backend web framework.
- **SQLAlchemy**: ORM for database interactions.
- **Pandas**: For data manipulation and CSV processing.
- **PyJWT**: For JSON Web Token authentication.
- **Passlib**: For password hashing (bcrypt).

### Frontend Dependencies
- **Bootstrap 5**: CSS framework.
- **Chart.js**: JavaScript library for data visualization.
- **Font Awesome**: Icon library.
- **Axios**: HTTP client for API communication.

### Database
- **PostgreSQL**: Primary relational database.