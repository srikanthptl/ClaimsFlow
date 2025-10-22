import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Button } from 'react-bootstrap';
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
      bgGradient: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
      icon: '⚠️',
      buttonText: 'View Critical'
    },
    { 
      count: stats.highPriority, 
      label: 'High Priority', 
      color: '#fd7e14', 
      bgGradient: 'linear-gradient(135deg, #ffa726 0%, #fb8c00 100%)',
      icon: '📊',
      buttonText: 'View High'
    },
    { 
      count: stats.mediumPriority, 
      label: 'Medium Priority', 
      color: '#17a2b8', 
      bgGradient: 'linear-gradient(135deg, #29b6f6 0%, #039be5 100%)',
      icon: '📈',
      buttonText: 'View Medium'
    },
    { 
      count: stats.lowPriority, 
      label: 'Low Priority', 
      color: '#28a745', 
      bgGradient: 'linear-gradient(135deg, #66bb6a 0%, #43a047 100%)',
      icon: '✅',
      buttonText: 'View Low'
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
      backgroundColor: 'rgba(102, 126, 234, 0.8)',
      borderColor: 'rgba(102, 126, 234, 1)',
      borderWidth: 1
    }]
  };

  return (
    <div style={{ background: '#f4f6f9', minHeight: '100vh', paddingBottom: '40px' }}>
      {/* Top Bar */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '20px 0',
        marginBottom: '30px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
      }}>
        <Container>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h4 className="mb-1" style={{ fontWeight: 'bold' }}>
                <i className="fas fa-chart-line me-2"></i>
                Dashboard Overview
              </h4>
              <p className="mb-0" style={{ opacity: 0.9, fontSize: '14px' }}>
                Monitor your claims, track performance, and manage your AR workflow
              </p>
            </div>
            <Button 
              variant="light" 
              size="sm"
              style={{ 
                borderRadius: '20px',
                padding: '8px 20px',
                fontWeight: '500'
              }}
            >
              <i className="fas fa-download me-2"></i>
              Generate Report
            </Button>
          </div>
        </Container>
      </div>

      <Container>
        {/* Top Stats Cards */}
        <Row className="mb-4">
          <Col md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '15px',
              background: 'linear-gradient(135deg, #4e54c8 0%, #8f94fb 100%)',
              color: 'white',
              boxShadow: '0 8px 16px rgba(78, 84, 200, 0.3)',
              height: '100%'
            }}>
              <Card.Body className="d-flex justify-content-between align-items-center p-4">
                <div>
                  <h2 style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '5px' }}>
                    {stats.totalClaims.toLocaleString()}
                  </h2>
                  <p style={{ fontSize: '16px', marginBottom: 0, opacity: 0.9 }}>Total Claims</p>
                </div>
                <div style={{ fontSize: '50px', opacity: 0.3 }}>
                  <i className="fas fa-file-medical"></i>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '15px',
              background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
              color: 'white',
              boxShadow: '0 8px 16px rgba(17, 153, 142, 0.3)',
              height: '100%'
            }}>
              <Card.Body className="d-flex justify-content-between align-items-center p-4">
                <div>
                  <h2 style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '5px' }}>
                    ${(stats.totalBalance / 1000000).toFixed(2)}M
                  </h2>
                  <p style={{ fontSize: '16px', marginBottom: 0, opacity: 0.9 }}>Total Balance</p>
                </div>
                <div style={{ fontSize: '50px', opacity: 0.3 }}>
                  <i className="fas fa-dollar-sign"></i>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Priority Cards */}
        <Row className="mb-4">
          {priorityCards.map((priority, index) => (
            <Col lg={3} md={6} className="mb-3" key={index}>
              <Card style={{
                border: 'none',
                borderRadius: '15px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                overflow: 'hidden',
                transition: 'transform 0.2s, box-shadow 0.2s',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
              }}>
                <Card.Body className="text-center p-4">
                  <div style={{ fontSize: '40px', marginBottom: '15px' }}>
                    {priority.icon}
                  </div>
                  <h2 style={{ 
                    fontSize: '42px', 
                    fontWeight: 'bold', 
                    color: priority.color,
                    marginBottom: '8px'
                  }}>
                    {priority.count.toLocaleString()}
                  </h2>
                  <p style={{ 
                    fontSize: '14px', 
                    color: '#6c757d',
                    marginBottom: '15px',
                    fontWeight: '500'
                  }}>
                    {priority.label}
                  </p>
                  <Button 
                    size="sm"
                    style={{
                      background: priority.bgGradient,
                      border: 'none',
                      borderRadius: '20px',
                      padding: '6px 20px',
                      fontSize: '13px',
                      fontWeight: '500',
                      color: 'white',
                      width: '100%'
                    }}
                  >
                    {priority.buttonText}
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Quick Stats Row */}
        <Row className="mb-4">
          <Col md={4} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '15px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
            }}>
              <Card.Body className="p-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="d-flex align-items-center mb-1">
                      <i className="fas fa-bolt me-2"></i>
                      <span style={{ fontSize: '12px', opacity: 0.9 }}>QUICK ACTIONS</span>
                    </div>
                    <p style={{ fontSize: '14px', marginBottom: 0 }}>Streamline workflow</p>
                  </div>
                  <div style={{ fontSize: '24px', opacity: 0.3 }}>
                    <i className="fas fa-rocket"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '15px',
              background: 'white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
            }}>
              <Card.Body className="p-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="d-flex align-items-center mb-1">
                      <Badge bg="success" className="me-2">ONLINE</Badge>
                      <span style={{ fontSize: '12px', color: '#6c757d' }}>SYSTEM STATUS</span>
                    </div>
                    <p style={{ fontSize: '14px', marginBottom: 0, color: '#495057' }}>All systems operational</p>
                  </div>
                  <div style={{ fontSize: '24px', color: '#28a745' }}>
                    <i className="fas fa-check-circle"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '15px',
              background: 'white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
            }}>
              <Card.Body className="p-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="d-flex align-items-center mb-1">
                      <Badge bg="info" className="me-2">{stats.activeUsers}</Badge>
                      <span style={{ fontSize: '12px', color: '#6c757d' }}>ACTIVE USERS</span>
                    </div>
                    <p style={{ fontSize: '14px', marginBottom: 0, color: '#495057' }}>Currently online: {stats.activeUsers}</p>
                  </div>
                  <div style={{ fontSize: '24px', color: '#17a2b8' }}>
                    <i className="fas fa-users"></i>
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
              borderRadius: '15px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              height: '100%'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 style={{ fontWeight: 'bold', color: '#2c3e50', marginBottom: 0 }}>
                    <i className="fas fa-chart-pie me-2" style={{ color: '#667eea' }}></i>
                    Claims by Status
                  </h5>
                  <Badge bg="secondary" pill>Live</Badge>
                </div>
                <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
              borderRadius: '15px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              height: '100%'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 style={{ fontWeight: 'bold', color: '#2c3e50', marginBottom: 0 }}>
                    <i className="fas fa-chart-bar me-2" style={{ color: '#667eea' }}></i>
                    Aging Breakdown
                  </h5>
                  <Badge bg="secondary" pill>Updated</Badge>
                </div>
                <div style={{ height: '300px' }}>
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

        {/* Today's Summary */}
        <Row>
          <Col lg={12}>
            <Card style={{
              border: 'none',
              borderRadius: '15px',
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              boxShadow: '0 8px 16px rgba(240, 147, 251, 0.3)'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 style={{ fontWeight: 'bold', marginBottom: '10px' }}>
                      <i className="fas fa-calendar-check me-2"></i>
                      Today's Summary
                    </h5>
                    <p style={{ marginBottom: 0, opacity: 0.9 }}>
                      Claims Processed: <strong>{stats.processing}</strong> | 
                      Active Users: <strong>{stats.activeUsers}</strong> | 
                      Completion Rate: <strong>89%</strong>
                    </p>
                  </div>
                  <div style={{ 
                    background: 'rgba(255,255,255,0.2)', 
                    borderRadius: '50%',
                    width: '60px',
                    height: '60px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '30px'
                  }}>
                    <i className="fas fa-trophy"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Floating Action Button */}
        <Button 
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            boxShadow: '0 8px 16px rgba(102, 126, 234, 0.4)',
            fontSize: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
        >
          <i className="fas fa-plus"></i>
        </Button>
      </Container>
    </div>
  );
};

export default Dashboard;
