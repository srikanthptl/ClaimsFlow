import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Badge } from 'react-bootstrap';
import { ticketsService } from '../services/api';

interface Ticket {
  id: number;
  ticketNumber: string;
  title: string;
  description?: string;
  claimId?: string;
  ticketType: string;
  status: string;
  priority: string;
  category: string;
  assignedTo?: string;
  assignedBy?: string;
  createdBy: string;
  estimatedHours?: number;
  actualHours?: number;
  dueDate?: string;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

const Tickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    claimId: '',
    ticketType: 'General',
    priority: 'Medium',
    category: 'General',
    assignedTo: '',
    estimatedHours: 0,
    dueDate: '',
  });

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const data = await ticketsService.getTickets();
      setTickets(data);
    } catch (error) {
      console.error('Error loading tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShowCreate = () => {
    setFormData({
      title: '',
      description: '',
      claimId: '',
      ticketType: 'General',
      priority: 'Medium',
      category: 'General',
      assignedTo: '',
      estimatedHours: 0,
      dueDate: '',
    });
    setShowModal(true);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await ticketsService.createTicket(formData);
      setShowModal(false);
      loadTickets();
    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  };

  const handleAssignTicket = async (ticketId: number, agentUsername: string) => {
    try {
      await ticketsService.assignTicket(ticketId, agentUsername);
      loadTickets();
    } catch (error) {
      console.error('Error assigning ticket:', error);
    }
  };

  const getPriorityBadge = (priority: string) => {
    const variants: any = {
      Low: 'info',
      Medium: 'warning',
      High: 'danger',
      Urgent: 'danger',
    };
    return <Badge bg={variants[priority] || 'secondary'}>{priority}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const variants: any = {
      Open: 'primary',
      'In Progress': 'warning',
      Resolved: 'success',
      Closed: 'secondary',
      'On Hold': 'secondary',
    };
    return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>;
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h2>Ticket Management</h2>
        </Col>
        <Col className="text-end">
          <Button variant="primary" onClick={handleShowCreate}>
            <i className="fas fa-plus me-2"></i>
            Create Ticket
          </Button>
        </Col>
      </Row>

      <Card>
        <Card.Body>
          <div className="table-responsive">
            <Table hover>
              <thead>
                <tr>
                  <th>Ticket #</th>
                  <th>Title</th>
                  <th>Claim ID</th>
                  <th>Type</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th>Created By</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>{ticket.ticketNumber}</td>
                    <td>{ticket.title}</td>
                    <td>{ticket.claimId || 'N/A'}</td>
                    <td>{ticket.ticketType}</td>
                    <td>{getPriorityBadge(ticket.priority)}</td>
                    <td>{getStatusBadge(ticket.status)}</td>
                    <td>{ticket.assignedTo || 'Unassigned'}</td>
                    <td>{ticket.createdBy}</td>
                    <td>{ticket.dueDate ? new Date(ticket.dueDate).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => {
                          const agent = prompt('Enter agent username to assign:');
                          if (agent) handleAssignTicket(ticket.id, agent);
                        }}
                      >
                        Assign
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create Ticket</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleCreateTicket}>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Claim ID (Optional)</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.claimId}
                    onChange={(e) => setFormData({ ...formData, claimId: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Ticket Type</Form.Label>
                  <Form.Select
                    value={formData.ticketType}
                    onChange={(e) => setFormData({ ...formData, ticketType: e.target.value })}
                  >
                    <option value="General">General</option>
                    <option value="Appeal">Appeal</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Escalation">Escalation</option>
                    <option value="Research">Research</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Priority</Form.Label>
                  <Form.Select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Assigned To (Username)</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Estimated Hours</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.5"
                    value={formData.estimatedHours}
                    onChange={(e) => setFormData({ ...formData, estimatedHours: parseFloat(e.target.value) })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Due Date</Form.Label>
              <Form.Control
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </Form.Group>

            <Button variant="primary" type="submit">
              Create Ticket
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Tickets;
