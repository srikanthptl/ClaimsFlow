import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert } from 'react-bootstrap';
import { automationService } from '../services/api';

const Automation: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [claimIds, setClaimIds] = useState('');
  const [assignResult, setAssignResult] = useState<any>(null);
  const [appealData, setAppealData] = useState({
    claimNumber: '',
    serviceDate: '',
    amount: 0,
    patientName: '',
    providerName: '',
    denialReason: '',
  });
  const [appealLetter, setAppealLetter] = useState('');

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      const data = await automationService.getMetrics();
      setMetrics(data);
    } catch (error) {
      console.error('Error loading metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSmartAssign = async () => {
    try {
      const ids = claimIds.split(',').map((id) => parseInt(id.trim())).filter((id) => !isNaN(id));
      const result = await automationService.smartAssign(ids);
      setAssignResult(result);
    } catch (error) {
      console.error('Error assigning claims:', error);
    }
  };

  const handleGenerateAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const letter = await automationService.generateAppeal(appealData);
      setAppealLetter(letter);
    } catch (error) {
      console.error('Error generating appeal:', error);
    }
  };

  const handleScheduleFollowUps = async () => {
    try {
      const ids = claimIds.split(',').map((id) => parseInt(id.trim())).filter((id) => !isNaN(id));
      const schedules = await automationService.scheduleFollowUps(ids);
      alert(`Scheduled ${schedules.length} follow-ups`);
    } catch (error) {
      console.error('Error scheduling follow-ups:', error);
    }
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
      <h2 className="mb-4">Automation Dashboard</h2>

      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted mb-2">Tasks Automated Today</h6>
              <h2 className="fw-bold text-primary">{metrics?.tasksAutomatedToday || 0}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted mb-2">Time Saved (Hours)</h6>
              <h2 className="fw-bold text-success">{metrics?.timeSavedHours?.toFixed(1) || '0.0'}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted mb-2">Success Rate</h6>
              <h2 className="fw-bold text-info">{metrics?.automationSuccessRate?.toFixed(1) || '0.0'}%</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted mb-2">Queue Length</h6>
              <h2 className="fw-bold text-warning">{metrics?.queueLength || 0}</h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5>Smart Claim Assignment</h5>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Claim IDs (comma-separated)</Form.Label>
                <Form.Control
                  type="text"
                  value={claimIds}
                  onChange={(e) => setClaimIds(e.target.value)}
                  placeholder="1, 2, 3, 4, 5"
                />
              </Form.Group>
              <Button variant="primary" onClick={handleSmartAssign} className="me-2">
                Smart Assign
              </Button>
              <Button variant="secondary" onClick={handleScheduleFollowUps}>
                Schedule Follow-ups
              </Button>
              {assignResult && (
                <Alert variant="success" className="mt-3">
                  <strong>Assignment Complete!</strong>
                  <ul className="mt-2 mb-0">
                    <li>Total Assigned: {assignResult.totalAssigned}</li>
                    <li>Success Rate: {(assignResult.successRate * 100).toFixed(1)}%</li>
                  </ul>
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card>
            <Card.Header>
              <h5>Appeal Letter Generator</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleGenerateAppeal}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Claim Number</Form.Label>
                      <Form.Control
                        type="text"
                        value={appealData.claimNumber}
                        onChange={(e) => setAppealData({ ...appealData, claimNumber: e.target.value })}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Service Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={appealData.serviceDate}
                        onChange={(e) => setAppealData({ ...appealData, serviceDate: e.target.value })}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Amount</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        value={appealData.amount}
                        onChange={(e) => setAppealData({ ...appealData, amount: parseFloat(e.target.value) })}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Patient Name</Form.Label>
                      <Form.Control
                        type="text"
                        value={appealData.patientName}
                        onChange={(e) => setAppealData({ ...appealData, patientName: e.target.value })}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Provider Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={appealData.providerName}
                    onChange={(e) => setAppealData({ ...appealData, providerName: e.target.value })}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Denial Reason</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={appealData.denialReason}
                    onChange={(e) => setAppealData({ ...appealData, denialReason: e.target.value })}
                    required
                  />
                </Form.Group>

                <Button variant="primary" type="submit">
                  Generate Appeal Letter
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {appealLetter && (
        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h5>Generated Appeal Letter</h5>
              </Card.Header>
              <Card.Body>
                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{appealLetter}</pre>
                <Button variant="success" onClick={() => navigator.clipboard.writeText(appealLetter)}>
                  Copy to Clipboard
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default Automation;
