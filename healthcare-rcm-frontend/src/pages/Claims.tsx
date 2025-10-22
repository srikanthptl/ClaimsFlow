import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Badge, Alert, InputGroup } from 'react-bootstrap';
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
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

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
    const config: any = {
      Critical: { bg: 'danger', text: 'Critical' },
      High: { bg: 'warning', text: 'High' },
      Medium: { bg: 'primary', text: 'Medium' },
      Low: { bg: 'success', text: 'Low' },
      Urgent: { bg: 'danger', text: 'Urgent' },
    };
    const cfg = config[priority] || { bg: 'secondary', text: priority };
    return <Badge bg={cfg.bg}>{cfg.text}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const config: any = {
      Pending: { bg: 'warning', text: 'Pending' },
      'In Progress': { bg: 'info', text: 'In Progress' },
      Submitted: { bg: 'primary', text: 'Submitted' },
      Paid: { bg: 'success', text: 'Paid' },
      Resolved: { bg: 'success', text: 'Resolved' },
      Denied: { bg: 'danger', text: 'Denied' },
      'On Hold': { bg: 'secondary', text: 'On Hold' },
    };
    const cfg = config[status] || { bg: 'secondary', text: status };
    return <Badge bg={cfg.bg}>{cfg.text}</Badge>;
  };

  const filteredClaims = claims.filter((claim) => {
    const matchesStatus = filterStatus === 'All' || claim.status === filterStatus;
    const matchesPriority = filterPriority === 'All' || claim.priority === filterPriority;
    const matchesSearch = 
      claim.claimId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      claim.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (claim.payer && claim.payer.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesPriority && matchesSearch;
  });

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
    <div style={{ background: '#f5f7fa', minHeight: '100vh', paddingBottom: '40px' }}>
      <Container fluid style={{ padding: '30px' }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 style={{ fontWeight: '600', color: '#2c3e50', marginBottom: 0 }}>
            <i className="fas fa-file-medical me-2"></i>
            Claims Management
          </h4>
          <Button 
            style={{
              background: '#1976d2',
              border: 'none',
              borderRadius: '6px',
              padding: '10px 20px',
              fontWeight: '500'
            }}
            onClick={() => setShowUploadModal(true)}
          >
            <i className="fas fa-upload me-2"></i>
            Upload CSV
          </Button>
        </div>

        {uploadMessage && (
          <Alert 
            variant={uploadMessage.includes('Success') ? 'success' : 'danger'} 
            dismissible 
            onClose={() => setUploadMessage('')}
            style={{ borderRadius: '8px' }}
          >
            {uploadMessage}
          </Alert>
        )}

        <Card style={{
          border: 'none',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          marginBottom: '20px'
        }}>
          <Card.Body className="p-4">
            <Row className="mb-3">
              <Col md={4} className="mb-2">
                <InputGroup>
                  <InputGroup.Text style={{ background: 'white', border: '1px solid #dee2e6' }}>
                    <i className="fas fa-search" style={{ color: '#6c757d' }}></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search claims..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ borderLeft: 'none' }}
                  />
                </InputGroup>
              </Col>
              <Col md={3} className="mb-2">
                <Form.Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  style={{ borderRadius: '6px' }}
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Paid">Paid</option>
                  <option value="Denied">Denied</option>
                </Form.Select>
              </Col>
              <Col md={3} className="mb-2">
                <Form.Select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  style={{ borderRadius: '6px' }}
                >
                  <option value="All">All Priority</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </Form.Select>
              </Col>
              <Col md={2} className="mb-2">
                <Button 
                  variant="outline-secondary" 
                  className="w-100"
                  onClick={() => {
                    setSearchTerm('');
                    setFilterStatus('All');
                    setFilterPriority('All');
                  }}
                  style={{ borderRadius: '6px' }}
                >
                  <i className="fas fa-redo me-2"></i>
                  Reset
                </Button>
              </Col>
            </Row>
            
            <div className="table-responsive">
              <Table hover style={{ fontSize: '13px', marginBottom: 0 }}>
                <thead style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                  <tr>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Claim ID</th>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Patient</th>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Payer</th>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Balance</th>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Aging</th>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Days</th>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Status</th>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Priority</th>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Assigned To</th>
                    <th style={{ fontWeight: '600', padding: '12px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClaims.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-4" style={{ color: '#6c757d' }}>
                        <i className="fas fa-inbox fa-3x mb-3 d-block" style={{ opacity: 0.3 }}></i>
                        No claims found
                      </td>
                    </tr>
                  ) : (
                    filteredClaims.map((claim) => (
                      <tr key={claim.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '12px', fontWeight: '500', color: '#1976d2' }}>
                          {claim.claimId}
                        </td>
                        <td style={{ padding: '12px' }}>{claim.patientName}</td>
                        <td style={{ padding: '12px' }}>{claim.payer || 'N/A'}</td>
                        <td style={{ padding: '12px', fontWeight: '500', color: '#28a745' }}>
                          ${claim.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ padding: '12px' }}>
                          <Badge bg="secondary" pill>{claim.agingBucket || 'N/A'}</Badge>
                        </td>
                        <td style={{ padding: '12px' }}>{claim.daysOld || 'N/A'}</td>
                        <td style={{ padding: '12px' }}>{getStatusBadge(claim.status)}</td>
                        <td style={{ padding: '12px' }}>{getPriorityBadge(claim.priority)}</td>
                        <td style={{ padding: '12px' }}>{claim.assignedAgent || 'Unassigned'}</td>
                        <td style={{ padding: '12px' }}>
                          <Button 
                            size="sm" 
                            variant="outline-primary" 
                            onClick={() => handleEditClaim(claim)}
                            style={{ borderRadius: '4px', fontSize: '12px' }}
                          >
                            <i className="fas fa-edit me-1"></i>
                            Edit
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
            
            <div className="mt-3 d-flex justify-content-between align-items-center">
              <div style={{ fontSize: '13px', color: '#6c757d' }}>
                Showing {filteredClaims.length} of {claims.length} claims
              </div>
              <div>
                <Button size="sm" variant="outline-secondary" style={{ borderRadius: '4px', marginRight: '5px' }}>
                  <i className="fas fa-chevron-left"></i>
                </Button>
                <Button size="sm" variant="primary" style={{ borderRadius: '4px', marginRight: '5px' }}>
                  1
                </Button>
                <Button size="sm" variant="outline-secondary" style={{ borderRadius: '4px' }}>
                  <i className="fas fa-chevron-right"></i>
                </Button>
              </div>
            </div>
          </Card.Body>
        </Card>
      </Container>

      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)}>
        <Modal.Header closeButton style={{ background: '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
          <Modal.Title style={{ fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-upload me-2" style={{ color: '#1976d2' }}></i>
            Upload Claims CSV
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <Form>
            <Form.Group className="mb-3">
              <Form.Label style={{ fontWeight: '500' }}>Select CSV File</Form.Label>
              <Form.Control 
                type="file" 
                accept=".csv" 
                onChange={handleFileChange}
                style={{ borderRadius: '6px' }}
              />
              <Form.Text className="text-muted">
                <i className="fas fa-info-circle me-1"></i>
                CSV should contain: ClaimID, PatientName, ServiceDate, Payer, Balance
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer style={{ background: '#f8f9fa', borderTop: '1px solid #dee2e6' }}>
          <Button 
            variant="outline-secondary" 
            onClick={() => setShowUploadModal(false)}
            style={{ borderRadius: '6px' }}
          >
            Cancel
          </Button>
          <Button 
            style={{ background: '#1976d2', border: 'none', borderRadius: '6px' }}
            onClick={handleUploadCSV}
          >
            <i className="fas fa-upload me-2"></i>
            Upload
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton style={{ background: '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
          <Modal.Title style={{ fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-edit me-2" style={{ color: '#1976d2' }}></i>
            Edit Claim
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {selectedClaim && (
            <Form onSubmit={handleUpdateClaim}>
              <Form.Group className="mb-3">
                <Form.Label style={{ fontWeight: '500' }}>Claim ID</Form.Label>
                <Form.Control 
                  type="text" 
                  value={selectedClaim.claimId} 
                  disabled
                  style={{ borderRadius: '6px', background: '#f8f9fa' }}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label style={{ fontWeight: '500' }}>Patient Name</Form.Label>
                <Form.Control 
                  type="text" 
                  value={selectedClaim.patientName} 
                  disabled
                  style={{ borderRadius: '6px', background: '#f8f9fa' }}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label style={{ fontWeight: '500' }}>Status</Form.Label>
                <Form.Select
                  value={selectedClaim.status}
                  onChange={(e) => setSelectedClaim({ ...selectedClaim, status: e.target.value })}
                  style={{ borderRadius: '6px' }}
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
                <Form.Label style={{ fontWeight: '500' }}>Assigned Agent</Form.Label>
                <Form.Control
                  type="text"
                  value={selectedClaim.assignedAgent || ''}
                  onChange={(e) => setSelectedClaim({ ...selectedClaim, assignedAgent: e.target.value })}
                  placeholder="Enter agent name"
                  style={{ borderRadius: '6px' }}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label style={{ fontWeight: '500' }}>Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={selectedClaim.notes || ''}
                  onChange={(e) => setSelectedClaim({ ...selectedClaim, notes: e.target.value })}
                  placeholder="Add notes..."
                  style={{ borderRadius: '6px' }}
                />
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer style={{ background: '#f8f9fa', borderTop: '1px solid #dee2e6' }}>
          <Button 
            variant="outline-secondary" 
            onClick={() => setShowEditModal(false)}
            style={{ borderRadius: '6px' }}
          >
            Cancel
          </Button>
          <Button 
            style={{ background: '#1976d2', border: 'none', borderRadius: '6px' }}
            onClick={handleUpdateClaim}
          >
            <i className="fas fa-save me-2"></i>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Claims;
