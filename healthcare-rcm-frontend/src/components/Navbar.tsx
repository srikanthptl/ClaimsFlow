import React from 'react';
import { Navbar as BSNavbar, Container, Nav, NavDropdown } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <BSNavbar 
      style={{
        background: '#1976d2',
        padding: '0',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }} 
      variant="dark" 
      expand="lg"
    >
      <Container fluid style={{ padding: '0 20px' }}>
        {/* Logo/Branding */}
        <BSNavbar.Brand 
          as={Link} 
          to="/dashboard"
          style={{
            fontWeight: 'bold',
            fontSize: '18px',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            padding: '12px 0'
          }}
        >
          <i className="fas fa-hospital-alt me-2" style={{ fontSize: '24px' }}></i>
          Curo RCM Solutions
        </BSNavbar.Brand>
        
        <BSNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BSNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto" style={{ gap: '5px' }}>
            <Nav.Link 
              as={Link} 
              to="/dashboard"
              style={{
                color: 'white',
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '500',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-chart-line" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
              Dashboard
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/claims"
              style={{
                color: 'white',
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-file-medical" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
              Claims
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/performance"
              style={{
                color: 'white',
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-chart-bar" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
              Performance
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/compliance"
              style={{
                color: 'white',
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-shield-alt" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
              Compliance
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/tickets"
              style={{
                color: 'white',
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-ticket-alt" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
              Tickets
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/automation"
              style={{
                color: 'white',
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-cogs" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
              Automation
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/knowledge"
              style={{
                color: 'white',
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-book" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
              Knowledge
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/wellness"
              style={{
                color: 'white',
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-heartbeat" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
              Wellness
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/upload"
              style={{
                color: 'white',
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontSize: '11px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <i className="fas fa-upload" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
              Upload
            </Nav.Link>
            
            {isAdmin && (
              <Nav.Link 
                as={Link} 
                to="/users"
                style={{
                  color: 'white',
                  padding: '18px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  fontSize: '11px',
                  fontWeight: '500'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <i className="fas fa-users-cog" style={{ fontSize: '16px', marginBottom: '4px' }}></i>
                Users
              </Nav.Link>
            )}
          </Nav>
          
          <Nav>
            <NavDropdown 
              title={
                <span style={{ color: 'white', fontSize: '13px' }}>
                  <i className="fas fa-user-circle me-2"></i>
                  System Administrator ({user?.username || 'user'})
                </span>
              } 
              id="user-dropdown" 
              align="end"
            >
              <NavDropdown.Item disabled style={{ fontSize: '13px' }}>
                <strong>Role:</strong> {user?.role}
              </NavDropdown.Item>
              <NavDropdown.Item disabled style={{ fontSize: '13px' }}>
                <strong>Name:</strong> {user?.fullName}
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout} style={{ fontSize: '13px' }}>
                <i className="fas fa-sign-out-alt me-2"></i>
                Logout
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;
