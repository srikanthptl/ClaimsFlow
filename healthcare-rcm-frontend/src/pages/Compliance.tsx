import React from 'react';
import { Container, Row, Col, Card, Badge, ProgressBar, Table } from 'react-bootstrap';
import { Pie, Bar } from 'react-chartjs-2';

const Compliance: React.FC = () => {
  const complianceScore = 87;
  const hipaaScore = 92;
  const billingScore = 84;
  const documentationScore = 86;

  const pieData = {
    labels: ['Compliant', 'Non-Compliant', 'Pending Review'],
    datasets: [{
      data: [87, 8, 5],
      backgroundColor: ['#28a745', '#dc3545', '#ffc107'],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  };

  const barData = {
    labels: ['HIPAA', 'Billing', 'Documentation', 'Security', 'Privacy'],
    datasets: [{
      label: 'Compliance Score (%)',
      data: [92, 84, 86, 90, 88],
      backgroundColor: '#1976d2',
      borderColor: '#1976d2',
      borderWidth: 1
    }]
  };

  const violations = [
    { id: 1, type: 'Missing Documentation', severity: 'Medium', claim: 'CLM-2024-145', date: '2024-10-20', status: 'Under Review' },
    { id: 2, type: 'HIPAA Privacy Breach', severity: 'High', claim: 'CLM-2024-167', date: '2024-10-18', status: 'Resolved' },
    { id: 3, type: 'Billing Code Error', severity: 'Low', claim: 'CLM-2024-189', date: '2024-10-15', status: 'Open' },
    { id: 4, type: 'Incomplete Patient Consent', severity: 'Medium', claim: 'CLM-2024-203', date: '2024-10-12', status: 'In Progress' },
  ];

  const getSeverityBadge = (severity: string) => {
    const config: any = {
      Low: 'success',
      Medium: 'warning',
      High: 'danger',
      Critical: 'danger'
    };
    return <Badge bg={config[severity] || 'secondary'}>{severity}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const config: any = {
      Open: 'danger',
      'In Progress': 'info',
      'Under Review': 'warning',
      Resolved: 'success'
    };
    return <Badge bg={config[status] || 'secondary'}>{status}</Badge>;
  };

  return (
    <div style={{ background: '#f5f7fa', minHeight: '100vh', paddingBottom: '40px' }}>
      <Container fluid style={{ padding: '30px' }}>
        <h4 className="mb-4" style={{ fontWeight: '600', color: '#2c3e50' }}>
          <i className="fas fa-shield-alt me-2"></i>
          Compliance Audit Dashboard
        </h4>

        <Row className="mb-4">
          <Col lg={3} md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: 0 }}>
                    OVERALL COMPLIANCE
                  </h6>
                  <i className="fas fa-shield-check" style={{ fontSize: '24px', color: '#28a745' }}></i>
                </div>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#28a745', marginBottom: '10px' }}>
                  {complianceScore}%
                </h2>
                <ProgressBar now={complianceScore} variant="success" style={{ height: '8px' }} />
              </Card.Body>
            </Card>
          </Col>

          <Col lg={3} md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: 0 }}>
                    HIPAA COMPLIANCE
                  </h6>
                  <i className="fas fa-user-lock" style={{ fontSize: '24px', color: '#1976d2' }}></i>
                </div>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1976d2', marginBottom: '10px' }}>
                  {hipaaScore}%
                </h2>
                <ProgressBar now={hipaaScore} variant="primary" style={{ height: '8px' }} />
              </Card.Body>
            </Card>
          </Col>

          <Col lg={3} md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: 0 }}>
                    BILLING COMPLIANCE
                  </h6>
                  <i className="fas fa-file-invoice-dollar" style={{ fontSize: '24px', color: '#ffc107' }}></i>
                </div>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#ffc107', marginBottom: '10px' }}>
                  {billingScore}%
                </h2>
                <ProgressBar now={billingScore} variant="warning" style={{ height: '8px' }} />
              </Card.Body>
            </Card>
          </Col>

          <Col lg={3} md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: 0 }}>
                    DOCUMENTATION
                  </h6>
                  <i className="fas fa-file-alt" style={{ fontSize: '24px', color: '#17a2b8' }}></i>
                </div>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#17a2b8', marginBottom: '10px' }}>
                  {documentationScore}%
                </h2>
                <ProgressBar now={documentationScore} variant="info" style={{ height: '8px' }} />
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row className="mb-4">
          <Col lg={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white',
              height: '100%'
            }}>
              <Card.Body className="p-4">
                <h6 style={{ fontWeight: '600', marginBottom: '20px', color: '#2c3e50' }}>
                  <i className="fas fa-chart-pie me-2" style={{ color: '#1976d2' }}></i>
                  Compliance Status Distribution
                </h6>
                <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Pie data={pieData} options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          padding: 15,
                          font: { size: 12 }
                        }
                      }
                    }
                  }} />
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white',
              height: '100%'
            }}>
              <Card.Body className="p-4">
                <h6 style={{ fontWeight: '600', marginBottom: '20px', color: '#2c3e50' }}>
                  <i className="fas fa-chart-bar me-2" style={{ color: '#1976d2' }}></i>
                  Compliance Scores by Category
                </h6>
                <div style={{ height: '280px' }}>
                  <Bar data={barData} options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        max: 100,
                        grid: { color: 'rgba(0,0,0,0.05)' }
                      },
                      x: {
                        grid: { display: false }
                      }
                    }
                  }} />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row>
          <Col lg={12}>
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-4">
                <h6 style={{ fontWeight: '600', marginBottom: '20px', color: '#2c3e50' }}>
                  <i className="fas fa-exclamation-triangle me-2" style={{ color: '#dc3545' }}></i>
                  Recent Compliance Violations
                </h6>
                <Table hover responsive style={{ fontSize: '13px', marginBottom: 0 }}>
                  <thead style={{ background: '#f8f9fa' }}>
                    <tr>
                      <th>ID</th>
                      <th>Violation Type</th>
                      <th>Severity</th>
                      <th>Claim ID</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {violations.map((violation) => (
                      <tr key={violation.id}>
                        <td>{violation.id}</td>
                        <td>{violation.type}</td>
                        <td>{getSeverityBadge(violation.severity)}</td>
                        <td style={{ color: '#1976d2', fontWeight: '500' }}>{violation.claim}</td>
                        <td>{new Date(violation.date).toLocaleDateString()}</td>
                        <td>{getStatusBadge(violation.status)}</td>
                        <td>
                          <button 
                            className="btn btn-sm btn-outline-primary" 
                            style={{ borderRadius: '4px', fontSize: '12px' }}
                          >
                            <i className="fas fa-eye me-1"></i>
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Compliance;
