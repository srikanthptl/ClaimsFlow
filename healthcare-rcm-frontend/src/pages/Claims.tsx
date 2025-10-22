import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Badge, Alert } from 'react-bootstrap';
import { claimsService } from '../services/api';

interface Claim {
  id: number;
  claimId: string;
  patientName: string;
  patientDOB?: string;
  serviceDate?: string;
  payer?: string;
  balance: number;
  agingBucket?: string;
  daysOld?: number;
  status: string;
  category?: string;
  priority: string;
  assignedAgent?: string;
  lastActionDate?: string;
  notes?: string;
}

const Claims: React.FC = () => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [uploadMessage, setUploadMessage] = useState('');

  useEffect(() => {
    loadClaims();
  }, []);

  const loadClaims = async () => {
    try {
      const data = await claimsService.getClaims();
      setClaims(data);
    } catch (error) {
      console.error('Error loading claims:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCsvFile(e.target.files[0]);
    }
  };

  const handleUploadCSV = async () => {
    if (!csvFile) {
      setUploadMessage('Please select a CSV file');
      return;
    }

    try {
      const result = await claimsService.uploadCsv(csvFile);
      setUploadMessage(`Success! Imported ${result.claims_imported} claims`);
      setShowUploadModal(false);
      setCsvFile(null);
      loadClaims();
    } catch (error: any) {
      setUploadMessage(`Error: ${error.message}`);
    }
  };

  const handleEditClaim = (claim: Claim) => {
    setSelectedClaim(claim);
    setShowEditModal(true);
  };

  const handleUpdateClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaim) return;

    try {
      await claimsService.updateClaim(selectedClaim.id, {
        status: selectedClaim.status,
        notes: selectedClaim.notes || '',
        assignedAgent: selectedClaim.assignedAgent,
      });
      setShowEditModal(false);
      loadClaims();
    } catch (error) {
      console.error('Error updating claim:', error);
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
      Pending: 'warning',
      'In Progress': 'primary',
      Submitted: 'info',
      Paid: 'success',
      Denied: 'danger',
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
          <h2>Claims Management</h2>
        </Col>
        <Col className="text-end">
          <Button variant="primary" onClick={() => setShowUploadModal(true)}>
            <i className="fas fa-upload me-2"></i>
            Upload CSV
          </Button>
        </Col>
      </Row>

      {uploadMessage && (
        <Alert variant={uploadMessage.includes('Success') ? 'success' : 'danger'} dismissible onClose={() => setUploadMessage('')}>
          {uploadMessage}
        </Alert>
      )}

      <Card>
        <Card.Body>
          <div className="table-responsive">
            <Table hover>
              <thead>
                <tr>
                  <th>Claim ID</th>
                  <th>Patient</th>
                  <th>Payer</th>
                  <th>Balance</th>
                  <th>Aging</th>
                  <th>Days Old</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Assigned To</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {claims.map((claim) => (
                  <tr key={claim.id}>
                    <td>{claim.claimId}</td>
                    <td>{claim.patientName}</td>
                    <td>{claim.payer || 'N/A'}</td>
                    <td>${claim.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    <td>{claim.agingBucket || 'N/A'}</td>
                    <td>{claim.daysOld || 'N/A'}</td>
                    <td>{getStatusBadge(claim.status)}</td>
                    <td>{getPriorityBadge(claim.priority)}</td>
                    <td>{claim.assignedAgent || 'Unassigned'}</td>
                    <td>
                      <Button size="sm" variant="outline-primary" onClick={() => handleEditClaim(claim)}>
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Upload Claims CSV</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Select CSV File</Form.Label>
              <Form.Control type="file" accept=".csv" onChange={handleFileChange} />
              <Form.Text className="text-muted">
                CSV should contain: ClaimID, PatientName, ServiceDate, Payer, Balance
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUploadModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUploadCSV}>
            Upload
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Claim</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedClaim && (
            <Form onSubmit={handleUpdateClaim}>
              <Form.Group className="mb-3">
                <Form.Label>Claim ID</Form.Label>
                <Form.Control type="text" value={selectedClaim.claimId} disabled />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  value={selectedClaim.status}
                  onChange={(e) => setSelectedClaim({ ...selectedClaim, status: e.target.value })}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Paid">Paid</option>
                  <option value="Denied">Denied</option>
                  <option value="On Hold">On Hold</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Assigned Agent</Form.Label>
                <Form.Control
                  type="text"
                  value={selectedClaim.assignedAgent || ''}
                  onChange={(e) => setSelectedClaim({ ...selectedClaim, assignedAgent: e.target.value })}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={selectedClaim.notes || ''}
                  onChange={(e) => setSelectedClaim({ ...selectedClaim, notes: e.target.value })}
                />
              </Form.Group>

              <Button variant="primary" type="submit">
                Update Claim
              </Button>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Claims;
