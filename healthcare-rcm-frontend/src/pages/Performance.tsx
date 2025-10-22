import React from 'react';
import { Container, Row, Col, Card, Badge, ProgressBar, Table } from 'react-bootstrap';
import { Bar, Line } from 'react-chartjs-2';

const Performance: React.FC = () => {
  const agentPerformance = [
    { name: 'John Doe', tasksCompleted: 147, avgTime: '2.3 min', successRate: 92, efficiency: 95 },
    { name: 'Jane Smith', tasksCompleted: 156, avgTime: '2.8 min', successRate: 88, efficiency: 90 },
    { name: 'Mike Johnson', tasksCompleted: 132, avgTime: '1.9 min', successRate: 95, efficiency: 97 },
    { name: 'Sarah Williams', tasksCompleted: 139, avgTime: '2.1 min', successRate: 91, efficiency: 93 },
  ];

  const monthlyData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
    datasets: [{
      label: 'Claims Processed',
      data: [450, 520, 480, 610, 590, 650, 700, 680, 720, 750],
      backgroundColor: '#1976d2',
      borderColor: '#1976d2',
      borderWidth: 1
    }]
  };

  const trendData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      label: 'Efficiency %',
      data: [85, 87, 89, 92],
      borderColor: '#28a745',
      backgroundColor: 'rgba(40, 167, 69, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  return (
    <div style={{ background: '#f5f7fa', minHeight: '100vh', paddingBottom: '40px' }}>
      <Container fluid style={{ padding: '30px' }}>
        <h4 className="mb-4" style={{ fontWeight: '600', color: '#2c3e50' }}>
          <i className="fas fa-chart-bar me-2"></i>
          Performance Analytics
        </h4>

        <Row className="mb-4">
          <Col lg={3} md={6} className="mb-3">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-4 text-center">
                <i className="fas fa-tasks fa-2x mb-3" style={{ color: '#1976d2' }}></i>
                <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                  TOTAL PROCESSED
                </h6>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#2c3e50', marginBottom: 0 }}>
                  574
                </h2>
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
              <Card.Body className="p-4 text-center">
                <i className="fas fa-percentage fa-2x mb-3" style={{ color: '#28a745' }}></i>
                <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                  SUCCESS RATE
                </h6>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#28a745', marginBottom: 0 }}>
                  92%
                </h2>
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
              <Card.Body className="p-4 text-center">
                <i className="fas fa-clock fa-2x mb-3" style={{ color: '#ffc107' }}></i>
                <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                  AVG RESPONSE TIME
                </h6>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#ffc107', marginBottom: 0 }}>
                  2.3m
                </h2>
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
              <Card.Body className="p-4 text-center">
                <i className="fas fa-chart-line fa-2x mb-3" style={{ color: '#17a2b8' }}></i>
                <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                  EFFICIENCY SCORE
                </h6>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#17a2b8', marginBottom: 0 }}>
                  94%
                </h2>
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
                  <i className="fas fa-chart-bar me-2" style={{ color: '#1976d2' }}></i>
                  Monthly Claims Processed
                </h6>
                <div style={{ height: '280px' }}>
                  <Bar data={monthlyData} options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                      x: { grid: { display: false } }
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
                  <i className="fas fa-chart-line me-2" style={{ color: '#28a745' }}></i>
                  Weekly Efficiency Trend
                </h6>
                <div style={{ height: '280px' }}>
                  <Line data={trendData} options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { beginAtZero: true, max: 100, grid: { color: 'rgba(0,0,0,0.05)' } },
                      x: { grid: { display: false } }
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
                  <i className="fas fa-user-chart me-2" style={{ color: '#1976d2' }}></i>
                  Agent Performance Rankings
                </h6>
                <Table hover responsive style={{ fontSize: '13px', marginBottom: 0 }}>
                  <thead style={{ background: '#f8f9fa' }}>
                    <tr>
                      <th>Rank</th>
                      <th>Agent Name</th>
                      <th>Tasks Completed</th>
                      <th>Avg Time</th>
                      <th>Success Rate</th>
                      <th>Efficiency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agentPerformance.map((agent, index) => (
                      <tr key={index}>
                        <td>
                          <Badge bg={index === 0 ? 'warning' : 'secondary'} pill>
                            #{index + 1}
                          </Badge>
                        </td>
                        <td style={{ fontWeight: '500' }}>{agent.name}</td>
                        <td>{agent.tasksCompleted}</td>
                        <td>{agent.avgTime}</td>
                        <td>
                          <div className="d-flex align-items-center">
                            <ProgressBar 
                              now={agent.successRate} 
                              variant="success" 
                              style={{ height: '8px', width: '100px', marginRight: '10px' }} 
                            />
                            <span>{agent.successRate}%</span>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <ProgressBar 
                              now={agent.efficiency} 
                              variant="info" 
                              style={{ height: '8px', width: '100px', marginRight: '10px' }} 
                            />
                            <span>{agent.efficiency}%</span>
                          </div>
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

export default Performance;
