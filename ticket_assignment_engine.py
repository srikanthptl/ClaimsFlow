"""
Ticket Assignment Engine for Lead-to-Agent Assignment System
"""

import asyncio
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any
from sqlalchemy.orm import Session
from models import Ticket, User
import json
import random

class TicketAssignmentEngine:
    def __init__(self):
        self.assignment_rules = []
        self.agent_workload = {}
        self.assignment_stats = {
            'total_assigned': 0,
            'assignments_today': 0,
            'avg_assignment_time': 0,
            'agent_utilization': {},
            'priority_distribution': {}
        }
        self.load_default_rules()

    def load_default_rules(self):
        """Load default ticket assignment rules"""
        self.assignment_rules = [
            {
                'name': 'Critical Priority',
                'condition': lambda ticket: ticket.priority == 'critical',
                'action': 'assign_to_senior_agent',
                'priority': 1
            },
            {
                'name': 'Technical Category',
                'condition': lambda ticket: ticket.category == 'technical',
                'action': 'assign_to_technical_specialist',
                'priority': 2
            },
            {
                'name': 'High Priority',
                'condition': lambda ticket: ticket.priority == 'high',
                'action': 'assign_to_experienced_agent',
                'priority': 3
            },
            {
                'name': 'Billing Issues',
                'condition': lambda ticket: ticket.category == 'billing',
                'action': 'assign_to_billing_specialist',
                'priority': 4
            },
            {
                'name': 'Load Balancing',
                'condition': lambda ticket: True,
                'action': 'assign_by_workload',
                'priority': 5
            }
        ]

    async def assign_ticket(self, ticket: Ticket, db: Session, assigned_by: str) -> Dict[str, Any]:
        """Assign a ticket to an agent based on rules"""
        try:
            # Get available agents
            agents = db.query(User).filter(User.role == 'agent', User.is_active == True).all()
            
            if not agents:
                return {
                    'success': False,
                    'message': 'No available agents found',
                    'assigned_to': None
                }

            # Apply assignment rules in priority order
            assigned_agent = None
            rule_applied = None
            
            for rule in sorted(self.assignment_rules, key=lambda x: x['priority']):
                if rule['condition'](ticket):
                    assigned_agent = self._execute_assignment_action(rule['action'], ticket, agents, db)
                    rule_applied = rule['name']
                    break

            if assigned_agent:
                # Update ticket with assignment
                ticket.assigned_to = assigned_agent.username
                ticket.assigned_by = assigned_by
                ticket.status = 'assigned'
                ticket.updated_at = datetime.utcnow()
                
                db.commit()
                
                # Update statistics
                self._update_assignment_stats(ticket, assigned_agent, rule_applied)
                
                return {
                    'success': True,
                    'message': f'Ticket assigned to {assigned_agent.full_name}',
                    'assigned_to': assigned_agent.username,
                    'rule_applied': rule_applied,
                    'assignment_time': datetime.utcnow().isoformat()
                }
            else:
                return {
                    'success': False,
                    'message': 'Could not find suitable agent for assignment',
                    'assigned_to': None
                }
                
        except Exception as e:
            return {
                'success': False,
                'message': f'Assignment failed: {str(e)}',
                'assigned_to': None
            }

    def _execute_assignment_action(self, action: str, ticket: Ticket, agents: List[User], db: Session) -> Optional[User]:
        """Execute the assignment action based on rule"""
        
        if action == 'assign_to_senior_agent':
            # Find senior agents (you could add a seniority field to User model)
            senior_agents = [agent for agent in agents if 'senior' in agent.username.lower() or 'lead' in agent.username.lower()]
            return self._get_least_loaded_agent(senior_agents or agents, db)
            
        elif action == 'assign_to_technical_specialist':
            # Find technical specialists
            tech_agents = [agent for agent in agents if 'tech' in agent.username.lower() or 'dev' in agent.username.lower()]
            return self._get_least_loaded_agent(tech_agents or agents, db)
            
        elif action == 'assign_to_experienced_agent':
            # Find experienced agents based on ticket resolution history
            experienced_agents = self._get_experienced_agents(agents, db)
            return self._get_least_loaded_agent(experienced_agents or agents, db)
            
        elif action == 'assign_to_billing_specialist':
            # Find billing specialists
            billing_agents = [agent for agent in agents if 'billing' in agent.username.lower() or 'finance' in agent.username.lower()]
            return self._get_least_loaded_agent(billing_agents or agents, db)
            
        elif action == 'assign_by_workload':
            # Simple load balancing
            return self._get_least_loaded_agent(agents, db)
            
        return None

    def _get_least_loaded_agent(self, agents: List[User], db: Session) -> Optional[User]:
        """Get the agent with the least current workload"""
        if not agents:
            return None
            
        agent_loads = {}
        for agent in agents:
            # Count open/in_progress tickets assigned to this agent
            open_tickets = db.query(Ticket).filter(
                Ticket.assigned_to == agent.username,
                Ticket.status.in_(['open', 'in_progress', 'assigned'])
            ).count()
            agent_loads[agent.username] = open_tickets
        
        # Find agent with minimum load
        min_load_agent = min(agents, key=lambda agent: agent_loads.get(agent.username, 0))
        return min_load_agent

    def _get_experienced_agents(self, agents: List[User], db: Session) -> List[User]:
        """Get agents with high resolution rates"""
        experienced = []
        for agent in agents:
            resolved_count = db.query(Ticket).filter(
                Ticket.assigned_to == agent.username,
                Ticket.status == 'resolved'
            ).count()
            
            if resolved_count >= 5:  # Threshold for "experienced"
                experienced.append(agent)
        
        return experienced

    def _update_assignment_stats(self, ticket: Ticket, agent: User, rule: str):
        """Update assignment statistics"""
        self.assignment_stats['total_assigned'] += 1
        self.assignment_stats['assignments_today'] += 1
        
        # Update agent utilization
        if agent.username not in self.assignment_stats['agent_utilization']:
            self.assignment_stats['agent_utilization'][agent.username] = 0
        self.assignment_stats['agent_utilization'][agent.username] += 1
        
        # Update priority distribution
        if ticket.priority not in self.assignment_stats['priority_distribution']:
            self.assignment_stats['priority_distribution'][ticket.priority] = 0
        self.assignment_stats['priority_distribution'][ticket.priority] += 1

    async def bulk_assign_tickets(self, ticket_ids: List[int], db: Session, assigned_by: str) -> Dict[str, Any]:
        """Assign multiple tickets at once"""
        results = {
            'successful_assignments': 0,
            'failed_assignments': 0,
            'assignments': []
        }
        
        for ticket_id in ticket_ids:
            ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
            if ticket and not ticket.assigned_to:
                result = await self.assign_ticket(ticket, db, assigned_by)
                results['assignments'].append({
                    'ticket_id': ticket_id,
                    'ticket_number': ticket.ticket_number,
                    'result': result
                })
                
                if result['success']:
                    results['successful_assignments'] += 1
                else:
                    results['failed_assignments'] += 1
        
        return results

    def get_assignment_metrics(self) -> Dict[str, Any]:
        """Get current assignment metrics"""
        return {
            'total_assigned': self.assignment_stats['total_assigned'],
            'assignments_today': self.assignment_stats['assignments_today'],
            'active_rules': len(self.assignment_rules),
            'agent_utilization': self.assignment_stats['agent_utilization'],
            'priority_distribution': self.assignment_stats['priority_distribution']
        }

    def get_agent_workload(self, db: Session) -> Dict[str, Any]:
        """Get current workload for all agents"""
        agents = db.query(User).filter(User.role == 'agent', User.is_active == True).all()
        workload = {}
        
        for agent in agents:
            open_tickets = db.query(Ticket).filter(
                Ticket.assigned_to == agent.username,
                Ticket.status.in_(['open', 'in_progress', 'assigned'])
            ).count()
            
            resolved_tickets = db.query(Ticket).filter(
                Ticket.assigned_to == agent.username,
                Ticket.status == 'resolved'
            ).count()
            
            workload[agent.username] = {
                'full_name': agent.full_name,
                'open_tickets': open_tickets,
                'resolved_tickets': resolved_tickets,
                'utilization_percentage': min(100, (open_tickets / 10) * 100)  # Assuming 10 tickets = 100% capacity
            }
        
        return workload

    def add_assignment_rule(self, rule: Dict[str, Any]) -> bool:
        """Add a custom assignment rule"""
        try:
            self.assignment_rules.append(rule)
            # Re-sort by priority
            self.assignment_rules.sort(key=lambda x: x['priority'])
            return True
        except Exception:
            return False

    def generate_assignment_report(self, db: Session) -> Dict[str, Any]:
        """Generate comprehensive assignment report"""
        today = datetime.utcnow().date()
        week_ago = datetime.utcnow() - timedelta(days=7)
        
        # Today's assignments
        today_assignments = db.query(Ticket).filter(
            Ticket.updated_at >= datetime.combine(today, datetime.min.time())
        ).count()
        
        # Weekly assignments
        weekly_assignments = db.query(Ticket).filter(
            Ticket.updated_at >= week_ago
        ).count()
        
        # Priority breakdown
        priority_stats = {}
        for priority in ['low', 'medium', 'high', 'critical']:
            count = db.query(Ticket).filter(Ticket.priority == priority).count()
            priority_stats[priority] = count
        
        return {
            'assignments_today': today_assignments,
            'assignments_this_week': weekly_assignments,
            'priority_breakdown': priority_stats,
            'total_active_tickets': db.query(Ticket).filter(
                Ticket.status.in_(['open', 'in_progress', 'assigned'])
            ).count(),
            'agent_workload': self.get_agent_workload(db),
            'assignment_efficiency': self._calculate_assignment_efficiency(db)
        }

    def _calculate_assignment_efficiency(self, db: Session) -> float:
        """Calculate assignment efficiency based on resolution times"""
        resolved_tickets = db.query(Ticket).filter(
            Ticket.status == 'resolved',
            Ticket.resolved_at.isnot(None)
        ).all()
        
        if not resolved_tickets:
            return 0.0
        
        total_resolution_time = 0
        for ticket in resolved_tickets:
            if ticket.created_at and ticket.resolved_at:
                resolution_time = (ticket.resolved_at - ticket.created_at).total_seconds() / 3600  # hours
                total_resolution_time += resolution_time
        
        avg_resolution_time = total_resolution_time / len(resolved_tickets)
        # Efficiency score: lower average resolution time = higher efficiency
        efficiency = max(0, 100 - (avg_resolution_time / 24) * 10)  # Normalize to 0-100 scale
        
        return round(efficiency, 2)

# Global instance
ticket_assignment_engine = TicketAssignmentEngine()