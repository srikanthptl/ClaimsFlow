import React from 'react';
import { Container, Row, Col, Card, Badge, InputGroup, Form, Button } from 'react-bootstrap';

const Knowledge: React.FC = () => {
  const featuredArticles = [
    {
      id: 1,
      title: 'Understanding Healthcare Claims Processing',
      category: 'Claims',
      views: 1234,
      lastUpdated: '2024-10-15',
      author: 'John Doe',
      icon: 'fa-file-medical',
      color: '#1976d2'
    },
    {
      id: 2,
      title: 'HIPAA Compliance Best Practices',
      category: 'Compliance',
      views: 987,
      lastUpdated: '2024-10-18',
      author: 'Jane Smith',
      icon: 'fa-shield-alt',
      color: '#28a745'
    },
    {
      id: 3,
      title: 'Denial Management Strategies',
      category: 'Revenue Cycle',
      views: 756,
      lastUpdated: '2024-10-20',
      author: 'Mike Johnson',
      icon: 'fa-ban',
      color: '#dc3545'
    },
    {
      id: 4,
      title: 'Patient Insurance Verification Guide',
      category: 'Verification',
      views: 543,
      lastUpdated: '2024-10-12',
      author: 'Sarah Williams',
      icon: 'fa-id-card',
      color: '#ffc107'
    },
  ];

  const categories = [
    { name: 'Claims Processing', icon: 'fa-file-invoice-dollar', count: 45, color: '#1976d2' },
    { name: 'Compliance', icon: 'fa-shield-check', count: 32, color: '#28a745' },
    { name: 'Revenue Cycle', icon: 'fa-chart-line', count: 28, color: '#17a2b8' },
    { name: 'Billing Codes', icon: 'fa-barcode', count: 56, color: '#fd7e14' },
    { name: 'Insurance', icon: 'fa-hospital', count: 38, color: '#6f42c1' },
    { name: 'Patient Care', icon: 'fa-user-md', count: 24, color: '#e83e8c' },
  ];

  return (
    <div style={{ background: '#f5f7fa', minHeight: '100vh', paddingBottom: '40px' }}>
      <Container fluid style={{ padding: '30px' }}>
        <h4 className="mb-4" style={{ fontWeight: '600', color: '#2c3e50' }}>
          <i className="fas fa-book me-2"></i>
          Knowledge Base
        </h4>

        <Row className="mb-4">
          <Col lg={8} className="mx-auto">
            <InputGroup size="lg" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <InputGroup.Text style={{ background: 'white', border: '1px solid #dee2e6', borderRight: 'none' }}>
                <i className="fas fa-search" style={{ color: '#6c757d' }}></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search knowledge base articles..."
                style={{ borderLeft: 'none', fontSize: '16px', padding: '15px' }}
              />
              <Button style={{ background: '#1976d2', border: 'none', padding: '0 30px' }}>
                Search
              </Button>
            </InputGroup>
          </Col>
        </Row>

        <Row className="mb-4">
          <Col lg={12}>
            <h5 style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '20px' }}>
              <i className="fas fa-star me-2" style={{ color: '#ffc107' }}></i>
              Featured Articles
            </h5>
          </Col>
          {featuredArticles.map((article) => (
            <Col lg={6} key={article.id} className="mb-3">
              <Card style={{
                border: 'none',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                background: 'white',
                cursor: 'pointer',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                <Card.Body className="p-4">
                  <div className="d-flex align-items-start">
                    <div style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '8px',
                      background: article.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '15px',
                      flexShrink: 0
                    }}>
                      <i className={`fas ${article.icon}`} style={{ fontSize: '24px', color: 'white' }}></i>
                    </div>
                    <div style={{ flex: 1 }}>
                      <h6 style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '8px' }}>
                        {article.title}
                      </h6>
                      <div className="d-flex align-items-center mb-2" style={{ fontSize: '13px', color: '#6c757d' }}>
                        <Badge bg="secondary" pill className="me-2">{article.category}</Badge>
                        <span className="me-3">
                          <i className="fas fa-eye me-1"></i>
                          {article.views} views
                        </span>
                        <span>
                          <i className="fas fa-user me-1"></i>
                          {article.author}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#6c757d' }}>
                        Last updated: {new Date(article.lastUpdated).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <Row>
          <Col lg={12}>
            <h5 style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '20px' }}>
              <i className="fas fa-folder-open me-2" style={{ color: '#1976d2' }}></i>
              Browse by Category
            </h5>
          </Col>
          {categories.map((category, index) => (
            <Col lg={4} md={6} key={index} className="mb-3">
              <Card style={{
                border: 'none',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                background: 'white',
                cursor: 'pointer',
                transition: 'all 0.2s',
                borderLeft: `4px solid ${category.color}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
              }}>
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '8px',
                        background: `${category.color}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '15px'
                      }}>
                        <i className={`fas ${category.icon}`} style={{ fontSize: '20px', color: category.color }}></i>
                      </div>
                      <div>
                        <h6 style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '5px' }}>
                          {category.name}
                        </h6>
                        <div style={{ fontSize: '13px', color: '#6c757d' }}>
                          {category.count} articles
                        </div>
                      </div>
                    </div>
                    <i className="fas fa-chevron-right" style={{ color: '#6c757d', fontSize: '16px' }}></i>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <Row className="mt-4">
          <Col lg={12}>
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
              color: 'white'
            }}>
              <Card.Body className="p-4 text-center">
                <i className="fas fa-question-circle fa-3x mb-3" style={{ opacity: 0.8 }}></i>
                <h5 style={{ fontWeight: '600', marginBottom: '10px' }}>
                  Can't find what you're looking for?
                </h5>
                <p style={{ marginBottom: '15px', opacity: 0.9 }}>
                  Contact our support team for assistance or submit a request for new documentation.
                </p>
                <Button variant="light" style={{ borderRadius: '6px', fontWeight: '500' }}>
                  <i className="fas fa-envelope me-2"></i>
                  Contact Support
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Knowledge;
