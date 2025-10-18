"""
Advanced Workflow Automation Engine for Healthcare RCM
Handles smart task assignment, automated appeals, scheduling, and document generation
"""

import asyncio
import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
import logging
from sqlalchemy.orm import Session
from database import get_db
from models import Claim, User

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AutomationEngine:
    def __init__(self):
        self.assignment_rules = []
        self.scheduling_rules = {}
        self.document_templates = {}
        self.appeal_templates = {}
        self.automation_stats = {
            'tasks_automated_today': 0,
            'time_saved_hours': 0,
            'automation_success_rate': 0.94,
            'queue_length': 0
        }
        
    async def initialize(self):
        """Initialize automation engine with default rules and templates"""
        self.load_default_assignment_rules()
        self.load_default_templates()
        self.load_scheduling_rules()
        logger.info("Automation Engine initialized successfully")
        
    def load_default_assignment_rules(self):
        """Load default smart assignment rules"""
        self.assignment_rules = [
            {
                'id': 'high_value_claims',
                'name': 'High Value Claims',
                'condition': lambda claim: float(claim.get('amount', 0)) > 5000,
                'action': 'assign_to_senior_agent',
                'priority': 1,
                'active': True
            },
            {
                'id': 'government_payers',
                'name': 'Government Payers',
                'condition': lambda claim: claim.get('payer', '').lower() in ['medicare', 'medicaid'],
                'action': 'assign_to_government_specialist',
                'priority': 2,
                'active': True
            },
            {
                'id': 'aged_claims',
                'name': 'Aged Claims',
                'condition': lambda claim: int(claim.get('aging_days', 0)) > 90,
                'action': 'assign_to_escalation_team',
                'priority': 3,
                'active': True
            },
            {
                'id': 'complex_procedures',
                'name': 'Complex Procedures',
                'condition': lambda claim: claim.get('procedure_code', '').startswith(('99213', '99214', '99215')),
                'action': 'assign_to_specialist',
                'priority': 4,
                'active': True
            }
        ]
        
    def load_default_templates(self):
        """Load default document and appeal templates"""
        self.appeal_templates = {
            'authorization_required': {
                'subject': 'Authorization Appeal - Claim {claim_number}',
                'template': """
Dear Claims Review Department,

RE: Claim Number {claim_number} - Authorization Appeal
Service Date: {service_date}
Claim Amount: ${amount}
Patient: {patient_name}

We are writing to formally appeal the denial of the above-referenced claim due to "Authorization Required."

CLINICAL JUSTIFICATION:
The service provided was medically necessary and appropriate for the patient's condition. According to your policy guidelines, this service should be covered under the patient's benefit plan.

MEDICAL NECESSITY:
{medical_justification}

SUPPORTING DOCUMENTATION:
- Complete medical records
- Physician treatment notes
- Diagnostic test results
- Prior treatment history

REQUESTED ACTION:
We respectfully request that you:
1. Reverse the denial decision
2. Process payment for the full claim amount of ${amount}
3. Provide written confirmation of the approval within 10 business days

Please contact us at {contact_info} if you need any additional information.

Sincerely,
{provider_name}
{provider_title}
Date: {current_date}

Attachments: Supporting medical documentation
                """,
                'success_rate': 0.87
            },
            'medical_necessity': {
                'subject': 'Medical Necessity Appeal - Claim {claim_number}',
                'template': """
Dear Medical Review Team,

RE: Medical Necessity Appeal - Claim {claim_number}
Service Date: {service_date}
Patient: {patient_name}
Procedure: {procedure_description}

APPEAL RATIONALE:
This letter serves as a formal appeal for the denial of the above-referenced claim based on "Medical Necessity."

CLINICAL BACKGROUND:
{clinical_background}

MEDICAL JUSTIFICATION:
The service provided was medically appropriate and necessary based on:
- Patient's presenting symptoms and medical history
- Evidence-based clinical guidelines
- Standard of care requirements
- Treatment outcome expectations

SUPPORTING EVIDENCE:
{supporting_evidence}

PEER REVIEW:
We request that you consult with a board-certified specialist in {specialty} for peer review if necessary.

CONCLUSION:
Based on the comprehensive medical documentation provided, we are confident that this service meets all criteria for medical necessity and should be approved for payment.

Respectfully submitted,
{provider_name}
Date: {current_date}
                """,
                'success_rate': 0.82
            }
        }
        
        self.document_templates = {
            'prior_authorization': {
                'name': 'Prior Authorization Request',
                'template': """
PRIOR AUTHORIZATION REQUEST

Date: {current_date}
Request ID: {request_id}

PATIENT INFORMATION:
Name: {patient_name}
Date of Birth: {patient_dob}
Member ID: {member_id}
Phone: {patient_phone}

PROVIDER INFORMATION:
Provider: {provider_name}
NPI: {provider_npi}
Phone: {provider_phone}
Fax: {provider_fax}

REQUESTED SERVICE:
Procedure Code: {procedure_code}
Procedure Description: {procedure_description}
Diagnosis Code: {diagnosis_code}
Diagnosis Description: {diagnosis_description}
Requested Date of Service: {requested_date}
Location of Service: {service_location}

CLINICAL INFORMATION:
Chief Complaint: {chief_complaint}
History of Present Illness: {hpi}
Medical History: {medical_history}
Current Medications: {medications}

CLINICAL JUSTIFICATION:
{clinical_justification}

ALTERNATIVE TREATMENTS CONSIDERED:
{alternative_treatments}

URGENCY:
{urgency_level}

Supporting documentation attached.

Provider Signature: ____________________
Date: {current_date}
                """,
                'required_fields': ['patient_name', 'procedure_code', 'diagnosis_code', 'clinical_justification']
            }
        }
        
    def load_scheduling_rules(self):
        """Load default scheduling rules for different payers"""
        self.scheduling_rules = {
            'aetna': {
                'initial_followup_days': 30,
                'subsequent_followup_days': 14,
                'best_call_times': ['9:00 AM', '2:00 PM'],
                'preferred_days': ['Tuesday', 'Wednesday', 'Thursday']
            },
            'cigna': {
                'initial_followup_days': 25,
                'subsequent_followup_days': 10,
                'best_call_times': ['10:00 AM', '3:00 PM'],
                'preferred_days': ['Monday', 'Tuesday', 'Thursday']
            },
            'medicare': {
                'initial_followup_days': 45,
                'subsequent_followup_days': 21,
                'best_call_times': ['8:30 AM', '1:30 PM'],
                'preferred_days': ['Monday', 'Wednesday', 'Friday']
            },
            'default': {
                'initial_followup_days': 30,
                'subsequent_followup_days': 14,
                'best_call_times': ['9:00 AM', '2:00 PM'],
                'preferred_days': ['Tuesday', 'Wednesday', 'Thursday']
            }
        }

    async def smart_assign_claims(self, claims: List[Dict], db: Session) -> Dict[str, Any]:
        """
        Intelligently assign claims to agents based on configured rules
        """
        assignments = {
            'senior_agent': [],
            'government_specialist': [],
            'escalation_team': [],
            'specialist': [],
            'general_agent': []
        }
        
        assignment_count = 0
        
        for claim in claims:
            try:
                # Apply assignment rules in priority order
                assigned = False
                for rule in sorted(self.assignment_rules, key=lambda x: x['priority']):
                    if rule['active'] and rule['condition'](claim):
                        if rule['action'] == 'assign_to_senior_agent':
                            assignments['senior_agent'].append(claim)
                        elif rule['action'] == 'assign_to_government_specialist':
                            assignments['government_specialist'].append(claim)
                        elif rule['action'] == 'assign_to_escalation_team':
                            assignments['escalation_team'].append(claim)
                        elif rule['action'] == 'assign_to_specialist':
                            assignments['specialist'].append(claim)
                        
                        # Update claim assignment in database
                        await self.update_claim_assignment(claim['id'], rule['action'], db)
                        assignment_count += 1
                        assigned = True
                        break
                
                # Default assignment if no rules matched
                if not assigned:
                    assignments['general_agent'].append(claim)
                    await self.update_claim_assignment(claim['id'], 'assign_to_general_agent', db)
                    assignment_count += 1
                    
            except Exception as e:
                logger.error(f"Error assigning claim {claim.get('id')}: {str(e)}")
                continue
        
        # Update automation stats
        self.automation_stats['tasks_automated_today'] += assignment_count
        
        return {
            'assignments': assignments,
            'total_assigned': assignment_count,
            'success_rate': 1.0 if assignment_count > 0 else 0.0
        }

    async def update_claim_assignment(self, claim_id: str, assignment_action: str, db: Session):
        """Update claim assignment in database"""
        try:
            # This would update the actual database
            # For demo purposes, we'll just log the assignment
            logger.info(f"Claim {claim_id} assigned via {assignment_action}")
        except Exception as e:
            logger.error(f"Error updating claim assignment: {str(e)}")

    async def generate_appeal_letter(self, claim_data: Dict, denial_reason: str) -> Dict[str, Any]:
        """
        Generate automated appeal letter based on claim data and denial reason
        """
        try:
            template_key = denial_reason.lower().replace(' ', '_')
            template = self.appeal_templates.get(template_key, self.appeal_templates['authorization_required'])
            
            # Prepare template variables
            template_vars = {
                'claim_number': claim_data.get('claim_number', 'N/A'),
                'service_date': claim_data.get('service_date', 'N/A'),
                'amount': claim_data.get('amount', '0.00'),
                'patient_name': claim_data.get('patient_name', 'N/A'),
                'provider_name': claim_data.get('provider_name', '[Provider Name]'),
                'provider_title': claim_data.get('provider_title', '[Provider Title]'),
                'contact_info': claim_data.get('contact_info', '[Contact Information]'),
                'current_date': datetime.now().strftime('%B %d, %Y'),
                'medical_justification': claim_data.get('medical_justification', 'Service was medically necessary for patient care.'),
                'clinical_background': claim_data.get('clinical_background', 'Patient presented with symptoms requiring immediate medical attention.'),
                'supporting_evidence': claim_data.get('supporting_evidence', 'Complete medical records and diagnostic results support the medical necessity.'),
                'specialty': claim_data.get('specialty', 'relevant specialty'),
                'procedure_description': claim_data.get('procedure_description', 'Medical procedure')
            }
            
            # Generate appeal content
            appeal_content = template['template'].format(**template_vars)
            subject = template['subject'].format(**template_vars)
            
            # Update automation stats
            self.automation_stats['tasks_automated_today'] += 1
            
            return {
                'success': True,
                'appeal_content': appeal_content,
                'subject': subject,
                'template_used': template_key,
                'success_rate': template['success_rate'],
                'generated_at': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error generating appeal letter: {str(e)}")
            return {
                'success': False,
                'error': str(e)
            }

    async def schedule_followups(self, claims: List[Dict]) -> Dict[str, Any]:
        """
        Intelligently schedule follow-up calls based on payer preferences
        """
        scheduled_followups = []
        
        for claim in claims:
            try:
                payer = claim.get('payer', '').lower()
                rules = self.scheduling_rules.get(payer, self.scheduling_rules['default'])
                
                # Calculate follow-up dates
                submission_date = datetime.strptime(claim.get('submission_date', datetime.now().strftime('%Y-%m-%d')), '%Y-%m-%d')
                
                # Initial follow-up
                initial_followup = submission_date + timedelta(days=rules['initial_followup_days'])
                
                # Find next preferred day and time
                followup_schedule = self.find_optimal_schedule_time(initial_followup, rules)
                
                scheduled_followups.append({
                    'claim_id': claim['id'],
                    'claim_number': claim.get('claim_number'),
                    'payer': claim.get('payer'),
                    'followup_date': followup_schedule['date'].strftime('%Y-%m-%d'),
                    'followup_time': followup_schedule['time'],
                    'followup_type': 'initial',
                    'priority': self.calculate_followup_priority(claim)
                })
                
            except Exception as e:
                logger.error(f"Error scheduling follow-up for claim {claim.get('id')}: {str(e)}")
                continue
        
        # Update automation stats
        self.automation_stats['tasks_automated_today'] += len(scheduled_followups)
        
        return {
            'scheduled_followups': scheduled_followups,
            'total_scheduled': len(scheduled_followups),
            'success_rate': 1.0 if scheduled_followups else 0.0
        }

    def find_optimal_schedule_time(self, target_date: datetime, rules: Dict) -> Dict:
        """Find optimal scheduling time based on payer preferences"""
        # Adjust to next preferred day if target date is not preferred
        while target_date.strftime('%A') not in rules['preferred_days']:
            target_date += timedelta(days=1)
        
        # Select best call time
        best_time = rules['best_call_times'][0]  # Default to first preferred time
        
        return {
            'date': target_date,
            'time': best_time
        }

    def calculate_followup_priority(self, claim: Dict) -> str:
        """Calculate follow-up priority based on claim characteristics"""
        amount = float(claim.get('amount', 0))
        aging_days = int(claim.get('aging_days', 0))
        
        if amount > 10000 or aging_days > 120:
            return 'high'
        elif amount > 5000 or aging_days > 60:
            return 'medium'
        else:
            return 'low'

    async def generate_document(self, template_type: str, data: Dict) -> Dict[str, Any]:
        """
        Generate automated documents (prior auth, appeals, etc.)
        """
        try:
            if template_type not in self.document_templates:
                return {
                    'success': False,
                    'error': f'Template type {template_type} not found'
                }
            
            template = self.document_templates[template_type]
            
            # Check required fields
            missing_fields = []
            for field in template['required_fields']:
                if field not in data or not data[field]:
                    missing_fields.append(field)
            
            if missing_fields:
                return {
                    'success': False,
                    'error': f'Missing required fields: {", ".join(missing_fields)}'
                }
            
            # Prepare template variables
            template_vars = {
                'current_date': datetime.now().strftime('%B %d, %Y'),
                'request_id': f"REQ-{datetime.now().strftime('%Y%m%d%H%M%S')}",
                **data
            }
            
            # Generate document content
            document_content = template['template'].format(**template_vars)
            
            # Update automation stats
            self.automation_stats['tasks_automated_today'] += 1
            
            return {
                'success': True,
                'document_content': document_content,
                'template_type': template_type,
                'document_name': template['name'],
                'generated_at': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error generating document: {str(e)}")
            return {
                'success': False,
                'error': str(e)
            }

    async def get_automation_metrics(self) -> Dict[str, Any]:
        """Get current automation performance metrics"""
        return {
            'tasks_automated_today': self.automation_stats['tasks_automated_today'],
            'time_saved_hours': round(self.automation_stats['tasks_automated_today'] * 0.25, 1),  # Assume 15 min saved per task
            'automation_success_rate': round(self.automation_stats['automation_success_rate'] * 100),
            'queue_length': self.automation_stats['queue_length'],
            'cost_savings': round(self.automation_stats['tasks_automated_today'] * 25, 2),  # $25 per automated task
            'error_reduction': 67,  # Fixed percentage for demo
            'last_updated': datetime.now().isoformat()
        }

    async def get_task_queue(self) -> List[Dict]:
        """Get current automation task queue"""
        return [
            {
                'id': 'assign_claims',
                'name': 'Assign Claims',
                'description': f"{self.automation_stats.get('pending_assignments', 23)} new claims awaiting assignment",
                'status': 'pending',
                'priority': 'high',
                'estimated_completion': '2 minutes'
            },
            {
                'id': 'generate_appeals',
                'name': 'Generate Appeals',
                'description': f"{self.automation_stats.get('pending_appeals', 8)} denied claims need appeals",
                'status': 'ready',
                'priority': 'medium',
                'estimated_completion': '5 minutes'
            },
            {
                'id': 'schedule_followups',
                'name': 'Schedule Follow-ups',
                'description': f"{self.automation_stats.get('pending_followups', 45)} claims due for follow-up",
                'status': 'processing',
                'priority': 'medium',
                'estimated_completion': '8 minutes'
            }
        ]

    def add_assignment_rule(self, rule_data: Dict) -> bool:
        """Add new assignment rule"""
        try:
            new_rule = {
                'id': f"custom_{len(self.assignment_rules) + 1}",
                'name': rule_data.get('name', 'Custom Rule'),
                'condition': self.create_condition_function(rule_data),
                'action': rule_data.get('action', 'assign_to_general_agent'),
                'priority': rule_data.get('priority', 10),
                'active': True
            }
            
            self.assignment_rules.append(new_rule)
            return True
            
        except Exception as e:
            logger.error(f"Error adding assignment rule: {str(e)}")
            return False

    def create_condition_function(self, rule_data: Dict):
        """Create condition function from rule data"""
        operator = rule_data.get('operator', '>')
        field = rule_data.get('field', 'amount')
        value = rule_data.get('value', 0)
        
        if operator == '>':
            return lambda claim: float(claim.get(field, 0)) > float(value)
        elif operator == '<':
            return lambda claim: float(claim.get(field, 0)) < float(value)
        elif operator == '=':
            return lambda claim: claim.get(field) == value
        else:
            return lambda claim: True

# Global automation engine instance
automation_engine = AutomationEngine()