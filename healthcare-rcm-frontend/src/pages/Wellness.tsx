import React from 'react';
import { Container, Row, Col, Card, Badge, ProgressBar } from 'react-bootstrap';

const Wellness: React.FC = () => {
  const agents = [
    {
      id: 1,
      name: 'John Doe',
      role: 'Senior Agent',
      workload: 85,
      stress: 'Medium',
      efficiency: 92,
      tasksCompleted: 147,
      avgResponseTime: '2.3 min',
      wellnessScore: 78,
      riskLevel: 'Low',
      lastBreak: '2 hours ago',
      avatar: 'JD',
      color: '#1976d2'
    },
    {
      id: 2,
      name: 'Jane Smith',
      role: 'Lead Agent',
      workload: 92,
      stress: 'High',
      efficiency: 88,
      tasksCompleted: 156,
      avgResponseTime: '2.8 min',
      wellnessScore: 65,
      riskLevel: 'Medium',
      lastBreak: '4 hours ago',
      avatar: 'JS',
      color: '#dc3545'
    },
    {
      id: 3,
      name: 'Mike Johnson',
      role: 'Agent',
      workload: 68,
      stress: 'Low',
      efficiency: 95,
      tasksCompleted: 132,
      avgResponseTime: '1.9 min',
      wellnessScore: 89,
      riskLevel: 'Low',
      lastBreak: '1 hour ago',
      avatar: 'MJ',
      color: '#28a745'
    },
    {
      id: 4,
      name: 'Sarah Williams',
      role: 'Agent',
      workload: 76,
      stress: 'Low',
      efficiency: 91,
      tasksCompleted: 139,
      avgResponseTime: '2.1 min',
      wellnessScore: 82,
      riskLevel: 'Low',
      lastBreak: '1.5 hours ago',
      avatar: 'SW',
      color: '#17a2b8'
    },
    {
      id: 5,
      name: 'David Brown',
      role: 'Senior Agent',
      workload: 88,
      stress: 'Medium',
      efficiency: 90,
      tasksCompleted: 151,
      avgResponseTime: '2.4 min',
      wellnessScore: 74,
      riskLevel: 'Medium',
      lastBreak: '3 hours ago',
      avatar: 'DB',
      color: '#ffc107'
    },
    {
      id: 6,
      name: 'Emily Davis',
      role: 'Agent',
      workload: 71,
      stress: 'Low',
      efficiency: 93,
      tasksCompleted: 128,
      avgResponseTime: '2.0 min',
      wellnessScore: 85,
      riskLevel: 'Low',
      lastBreak: '45 min ago',
      avatar: 'ED',
      color: '#6f42c1'
    },
  ];

  const getStressBadge = (stress: string) => {
    const config: any = {
      Low: { bg: 'success', text: 'Low Stress' },
      Medium: { bg: 'warning', text: 'Medium Stress' },
      High: { bg: 'danger', text: 'High Stress' }
    };
    const cfg = config[stress] || { bg: 'secondary', text: stress };
    return <Badge bg={cfg.bg}>{cfg.text}</Badge>;
  };

  const getRiskBadge = (risk: string) => {
    const config: any = {
      Low: { bg: 'success', text: 'Low Risk' },
      Medium: { bg: 'warning', text: 'Medium Risk' },
      High: { bg: 'danger', text: 'High Risk' }
    };
    const cfg = config[risk] || { bg: 'secondary', text: risk };
    return <Badge bg={cfg.bg}>{cfg.text}</Badge>;
  };

  const getWorkloadColor = (workload: number) => {
    if (workload < 70) return 'success';
    if (workload < 85) return 'warning';
    return 'danger';
  };

  return (
    <div style={{ background: '#f5f7fa', minHeight: '100vh', paddingBottom: '40px' }}>
      <Container fluid style={{ padding: '30px' }}>
        <h4 className="mb-4" style={{ fontWeight: '600', color: '#2c3e50' }}>
          <i className="fas fa-heartbeat me-2"></i>
          Agent Wellness Dashboard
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
                <i className="fas fa-users fa-2x mb-3" style={{ color: '#1976d2' }}></i>
                <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                  TOTAL AGENTS
                </h6>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#2c3e50', marginBottom: 0 }}>
                  {agents.length}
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
                <i className="fas fa-smile fa-2x mb-3" style={{ color: '#28a745' }}></i>
                <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                  AVG WELLNESS SCORE
                </h6>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#28a745', marginBottom: 0 }}>
                  {Math.round(agents.reduce((sum, agent) => sum + agent.wellnessScore, 0) / agents.length)}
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
                <i className="fas fa-exclamation-triangle fa-2x mb-3" style={{ color: '#ffc107' }}></i>
                <h6 style={{ color: '#6c757d', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                  AT RISK AGENTS
                </h6>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#ffc107', marginBottom: 0 }}>
                  {agents.filter(a => a.riskLevel === 'Medium' || a.riskLevel === 'High').length}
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
                  AVG EFFICIENCY
                </h6>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#17a2b8', marginBottom: 0 }}>
                  {Math.round(agents.reduce((sum, agent) => sum + agent.efficiency, 0) / agents.length)}%
                </h2>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row>
          {agents.map((agent) => (
            <Col lg={6} key={agent.id} className="mb-4">
              <Card style={{
                border: 'none',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                background: 'white',
                borderLeft: `4px solid ${agent.color}`
              }}>
                <Card.Body className="p-4">
                  <div className="d-flex align-items-start mb-3">
                    <div style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '50%',
                      background: agent.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '15px',
                      flexShrink: 0,
                      color: 'white',
                      fontSize: '20px',
                      fontWeight: 'bold'
                    }}>
                      {agent.avatar}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h6 style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '5px' }}>
                            {agent.name}
                          </h6>
                          <div style={{ fontSize: '13px', color: '#6c757d' }}>
                            {agent.role}
                          </div>
                        </div>
                        <div className="text-end">
                          <div style={{ fontSize: '24px', fontWeight: 'bold', color: agent.color, marginBottom: '5px' }}>
                            {agent.wellnessScore}
                          </div>
                          <div style={{ fontSize: '11px', color: '#6c757d' }}>Wellness Score</div>
                        </div>
                      </div>
                      <div className="d-flex gap-2 mb-3">
                        {getStressBadge(agent.stress)}
                        {getRiskBadge(agent.riskLevel)}
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-1" style={{ fontSize: '13px' }}>
                      <span style={{ color: '#6c757d' }}>Workload</span>
                      <strong>{agent.workload}%</strong>
                    </div>
                    <ProgressBar 
                      now={agent.workload} 
                      variant={getWorkloadColor(agent.workload)} 
                      style={{ height: '8px' }} 
                    />
                  </div>

                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-1" style={{ fontSize: '13px' }}>
                      <span style={{ color: '#6c757d' }}>Efficiency</span>
                      <strong>{agent.efficiency}%</strong>
                    </div>
                    <ProgressBar 
                      now={agent.efficiency} 
                      variant="info" 
                      style={{ height: '8px' }} 
                    />
                  </div>

                  <Row style={{ fontSize: '13px' }}>
                    <Col xs={6} className="mb-2">
                      <div style={{ color: '#6c757d' }}>Tasks Completed</div>
                      <div style={{ fontWeight: '600', color: '#2c3e50' }}>{agent.tasksCompleted}</div>
                    </Col>
                    <Col xs={6} className="mb-2">
                      <div style={{ color: '#6c757d' }}>Avg Response</div>
                      <div style={{ fontWeight: '600', color: '#2c3e50' }}>{agent.avgResponseTime}</div>
                    </Col>
                    <Col xs={12}>
                      <div style={{ color: '#6c757d' }}>Last Break</div>
                      <div style={{ fontWeight: '600', color: '#2c3e50' }}>
                        <i className="fas fa-clock me-1" style={{ color: '#6c757d' }}></i>
                        {agent.lastBreak}
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <Row>
          <Col lg={12}>
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
              color: 'white'
            }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 style={{ fontWeight: '600', marginBottom: '10px' }}>
                      <i className="fas fa-spa me-2"></i>
                      Wellness Tips
                    </h5>
                    <p style={{ marginBottom: 0, opacity: 0.9 }}>
                      Encourage regular breaks • Stay hydrated • Practice stress management • Maintain work-life balance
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
                    <i className="fas fa-heart"></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Wellness;
