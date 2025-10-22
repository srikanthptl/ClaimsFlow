import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();

  const handleDemoLogin = (role: 'admin' | 'agent') => {
    loginDemo(role);
    navigate('/dashboard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} sm={10} md={8} lg={5} xl={4}>
            <Card style={{ 
              border: 'none', 
              borderRadius: '15px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
            }}>
              <Card.Body style={{ padding: '40px' }}>
                <div className="text-center mb-4">
                  <div style={{
                    width: '80px',
                    height: '80px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 20px',
                    fontSize: '40px',
                    color: 'white'
                  }}>
                    <i className="fas fa-hospital"></i>
                  </div>
                  <h2 style={{ 
                    fontWeight: 'bold',
                    color: '#333',
                    marginBottom: '5px'
                  }}>Healthcare RCM</h2>
                  <p style={{ 
                    color: '#6c757d',
                    fontSize: '14px',
                    marginBottom: '0'
                  }}>AR Follow-Up Engine</p>
                </div>

                {error && (
                  <Alert variant="danger" style={{ borderRadius: '10px' }}>
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label style={{ fontWeight: '500', color: '#495057' }}>
                      Username
                    </Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter your username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      style={{
                        borderRadius: '10px',
                        padding: '12px 15px',
                        border: '1px solid #ced4da',
                        fontSize: '15px'
                      }}
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label style={{ fontWeight: '500', color: '#495057' }}>
                      Password
                    </Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      style={{
                        borderRadius: '10px',
                        padding: '12px 15px',
                        border: '1px solid #ced4da',
                        fontSize: '15px'
                      }}
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      fontSize: '16px',
                      fontWeight: '500',
                      marginBottom: '20px'
                    }}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Logging in...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sign-in-alt me-2"></i>
                        Login
                      </>
                    )}
                  </Button>
                </Form>

                <div style={{
                  marginTop: '25px',
                  padding: '20px',
                  background: '#f8f9fa',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <p style={{ 
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#495057',
                    marginBottom: '10px'
                  }}>
                    <i className="fas fa-info-circle me-2"></i>
                    Demo Credentials
                  </p>
                  <div style={{ fontSize: '13px', color: '#6c757d' }}>
                    <p style={{ marginBottom: '5px' }}>
                      <strong>Admin:</strong> admin / admin123
                    </p>
                    <p style={{ marginBottom: '0' }}>
                      <strong>Agent:</strong> agent / agent123
                    </p>
                  </div>
                </div>

                <div style={{
                  marginTop: '20px',
                  padding: '20px',
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <p style={{ 
                    fontSize: '14px',
                    fontWeight: '600',
                    color: 'white',
                    marginBottom: '12px'
                  }}>
                    <i className="fas fa-eye me-2"></i>
                    Preview All Pages (No Backend Required)
                  </p>
                  <div className="d-flex gap-2">
                    <Button
                      variant="light"
                      size="sm"
                      onClick={() => handleDemoLogin('admin')}
                      style={{
                        flex: 1,
                        fontWeight: '500',
                        borderRadius: '8px'
                      }}
                    >
                      <i className="fas fa-user-shield me-1"></i>
                      Demo as Admin
                    </Button>
                    <Button
                      variant="light"
                      size="sm"
                      onClick={() => handleDemoLogin('agent')}
                      style={{
                        flex: 1,
                        fontWeight: '500',
                        borderRadius: '8px'
                      }}
                    >
                      <i className="fas fa-user me-1"></i>
                      Demo as Agent
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>

            <div className="text-center mt-3">
              <p style={{ 
                color: 'white',
                fontSize: '13px',
                textShadow: '0 1px 3px rgba(0,0,0,0.3)'
              }}>
                © 2025 Healthcare RCM. All rights reserved.
              </p>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;
