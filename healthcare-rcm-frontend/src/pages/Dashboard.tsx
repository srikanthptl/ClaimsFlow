import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Button, Table } from 'react-bootstrap';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalClaims: 4221,
    totalBalance: 16948866,
    criticalPriority: 2116,
    highPriority: 4667,
    mediumPriority: 175,
    lowPriority: 1,
    activeUsers: 12,
    processing: 847,
    pendingClaims: 1543,
    resolvedClaims: 2678
  });

  const priorityCards = [
    { 
      count: stats.criticalPriority, 
      label: 'Critical Priority', 
      color: '#dc3545', 
      bgColor: '#dc3545',
      icon: 'fa-exclamation-triangle',
      description: 'Immediate attention required'
    },
    { 
      count: stats.highPriority, 
      label: 'High Priority', 
      color: '#fd7e14', 
      bgColor: '#fd7e14',
      icon: 'fa-arrow-up',
      description: 'Requires prompt action'
    },
    { 
      count: stats.mediumPriority, 
      label: 'Medium Priority', 
      color: '#0d6efd', 
      bgColor: '#0d6efd',
      icon: 'fa-minus',
      description: 'Normal processing'
    },
    { 
      count: stats.lowPriority, 
      label: 'Low Priority', 
      color: '#28a745', 
      bgColor: '#28a745',
      icon: 'fa-check-circle',
      description: 'Low urgency items'
    }
  ];

  const statusPieData = {
    labels: ['Pending', 'In Progress', 'Resolved'],
    datasets: [{
      data: [stats.pendingClaims, stats.processing, stats.resolvedClaims],
      backgroundColor: ['#ffc107', '#17a2b8', '#28a745'],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  };

  const agingBarData = {
    labels: ['0-30 Days', '31-60 Days', '61-90 Days', '91-120 Days', '120+ Days'],
    datasets: [{
      label: 'Claims Count',
      data: [850, 1200, 980, 650, 541],
      backgroundColor: '#1976d2',
      borderColor: '#1976d2',
      borderWidth: 1
    }]
  };

  return (
    <div style={{ background: '#f5f7fa', minHeight: '100vh', paddingBottom: '40px' }}>
      <Container fluid style={{ padding: '30px' }}>
        <h4 className="mb-4" style={{ fontWeight: '600', color: '#2c3e50' }}>
          <i className="fas fa-tachometer-alt me-2"></i>
          Dashboard Overview
        </h4>

        {/* Priority Cards */}
        <Row className="mb-4">
          {priorityCards.map((priority, index) => (
            <Col xl={3} lg={6} md={6} className="mb-3" key={index}>
              <Card style={{
                border: 'none',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                overflow: 'hidden',
                borderLeft: `4px solid ${priority.bgColor}`,
                transition: 'transform 0.2s',
                cursor: 'pointer',
                background: 'white'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                <Card.Body className="p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h6 style={{ 
                        color: '#6c757d', 
                        fontSize: '13px', 
                        fontWeight: '600',
                        textTransform: 'uppercase',
                        marginBottom: '8px'
                      }}>
                        {priority.label}
                      </h6>
                      <h2 style={{ 
                        fontSize: '36px', 
                        fontWeight: 'bold', 
                        color: priority.color,
                        marginBottom: '5px',
                        lineHeight: 1
                      }}>
                        {priority.count.toLocaleString()}
                      </h2>
                    </div>
                    <div style={{ 
                      fontSize: '32px', 
                      color: priority.color,
                      opacity: 0.7
                    }}>
                      <i className={`fas ${priority.icon}`}></i>
                    </div>
                  </div>
                  <p style={{ 
                    fontSize: '12px', 
                    color: '#6c757d',
                    marginBottom: 0
                  }}>
                    {priority.description}
                  </p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Stats Cards */}
        <Row className="mb-4">
          <Col lg={4} md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                      TOTAL CLAIMS
                    </h6>
                    <h3 style={{ fontSize: '28px', fontWeight: 'bold', color: '#2c3e50', marginBottom: 0 }}>
                      {stats.totalClaims.toLocaleString()}
                    </h3>
                  </div>
                  <div style={{ 
                    fontSize: '36px', 
                    color: '#1976d2',
                    opacity: 0.3
                  }}>
                    <i className="fas fa-file-medical"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                      TOTAL BALANCE
                    </h6>
                    <h3 style={{ fontSize: '28px', fontWeight: 'bold', color: '#28a745', marginBottom: 0 }}>
                      ${(stats.totalBalance / 1000000).toFixed(2)}M
                    </h3>
                  </div>
                  <div style={{ 
                    fontSize: '36px', 
                    color: '#28a745',
                    opacity: 0.3
                  }}>
                    <i className="fas fa-dollar-sign"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} md={12} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                      ACTIVE USERS
                    </h6>
                    <h3 style={{ fontSize: '28px', fontWeight: 'bold', color: '#17a2b8', marginBottom: 0 }}>
                      {stats.activeUsers}
                    </h3>
                  </div>
                  <div style={{ 
                    fontSize: '36px', 
                    color: '#17a2b8',
                    opacity: 0.3
                  }}>
                    <i className="fas fa-users"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Quick Actions & System Status */}
        <Row className="mb-4">
          <Col lg={4} md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white',
              height: '100%'
            }}>
              <Card.Body className="p-4">
                <h6 style={{ fontWeight: '600', marginBottom: '20px', color: '#2c3e50' }}>
                  <i className="fas fa-bolt me-2" style={{ color: '#ffc107' }}></i>
                  Quick Actions
                </h6>
                <div className="d-grid gap-2">
                  <Button variant="outline-primary" size="sm" style={{ borderRadius: '6px', fontSize: '13px' }}>
                    <i className="fas fa-upload me-2"></i>
                    Upload Claims
                  </Button>
                  <Button variant="outline-success" size="sm" style={{ borderRadius: '6px', fontSize: '13px' }}>
                    <i className="fas fa-file-export me-2"></i>
                    Generate Report
                  </Button>
                  <Button variant="outline-info" size="sm" style={{ borderRadius: '6px', fontSize: '13px' }}>
                    <i className="fas fa-sync me-2"></i>
                    Refresh Data
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white',
              height: '100%'
            }}>
              <Card.Body className="p-4">
                <h6 style={{ fontWeight: '600', marginBottom: '20px', color: '#2c3e50' }}>
                  <i className="fas fa-server me-2" style={{ color: '#28a745' }}></i>
                  System Status
                </h6>
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontSize: '13px' }}>API Server</span>
                    <Badge bg="success">ONLINE</Badge>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontSize: '13px' }}>Database</span>
                    <Badge bg="success">CONNECTED</Badge>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <span style={{ fontSize: '13px' }}>Last Sync</span>
                    <Badge bg="secondary">2 mins ago</Badge>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} md={12} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
              color: 'white',
              height: '100%'
            }}>
              <Card.Body className="p-4">
                <h6 style={{ fontWeight: '600', marginBottom: '15px' }}>
                  <i className="fas fa-calendar-check me-2"></i>
                  Today's Summary
                </h6>
                <div>
                  <div className="d-flex justify-content-between mb-2">
                    <span style={{ fontSize: '13px', opacity: 0.9 }}>Claims Processed</span>
                    <strong>{stats.processing}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span style={{ fontSize: '13px', opacity: 0.9 }}>Completion Rate</span>
                    <strong>89%</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span style={{ fontSize: '13px', opacity: 0.9 }}>Avg. Response Time</span>
                    <strong>2.4 min</strong>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Charts Row */}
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
                  Claims by Status
                </h6>
                <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Pie data={statusPieData} options={{ 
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
                  Aging Breakdown
                </h6>
                <div style={{ height: '280px' }}>
                  <Bar data={agingBarData} options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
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

        {/* Recent Activity */}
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
                  <i className="fas fa-history me-2" style={{ color: '#1976d2' }}></i>
                  Recent Activity
                </h6>
                <Table hover responsive style={{ fontSize: '13px', marginBottom: 0 }}>
                  <thead style={{ background: '#f8f9fa' }}>
                    <tr>
                      <th>Time</th>
                      <th>Action</th>
                      <th>User</th>
                      <th>Claim ID</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>10:45 AM</td>
                      <td>Claim Updated</td>
                      <td>John Doe</td>
                      <td>CLM-2024-001</td>
                      <td><Badge bg="success">Resolved</Badge></td>
                    </tr>
                    <tr>
                      <td>10:32 AM</td>
                      <td>Claim Assigned</td>
                      <td>Jane Smith</td>
                      <td>CLM-2024-002</td>
                      <td><Badge bg="info">In Progress</Badge></td>
                    </tr>
                    <tr>
                      <td>10:15 AM</td>
                      <td>New Claim</td>
                      <td>System</td>
                      <td>CLM-2024-003</td>
                      <td><Badge bg="warning">Pending</Badge></td>
                    </tr>
                    <tr>
                      <td>09:58 AM</td>
                      <td>Claim Updated</td>
                      <td>Mike Johnson</td>
                      <td>CLM-2024-004</td>
                      <td><Badge bg="success">Resolved</Badge></td>
                    </tr>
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

export default Dashboard;
