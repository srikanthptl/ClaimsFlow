import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { dashboardService } from '../services/api';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const agingBucketData = {
    labels: stats?.aging_breakdown?.map((item: any) => item.bucket) || [],
    datasets: [
      {
        label: 'Claims Count',
        data: stats?.aging_breakdown?.map((item: any) => item.count) || [],
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(255, 159, 64, 0.6)',
          'rgba(255, 99, 132, 0.6)',
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(255, 159, 64, 1)',
          'rgba(255, 99, 132, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const payerData = {
    labels: stats?.payer_breakdown?.slice(0, 10).map((item: any) => item.payer) || [],
    datasets: [
      {
        label: 'Balance ($)',
        data: stats?.payer_breakdown?.slice(0, 10).map((item: any) => item.balance) || [],
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  return (
    <Container fluid className="py-4">
      <h2 className="mb-4">Dashboard</h2>

      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <h6 className="text-muted mb-2">Total Claims</h6>
              <h2 className="fw-bold text-primary">{stats?.total_claims?.toLocaleString() || 0}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <h6 className="text-muted mb-2">Total Balance</h6>
              <h2 className="fw-bold text-success">
                ${stats?.total_balance?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
              </h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <h6 className="text-muted mb-2">Aging Buckets</h6>
              <h2 className="fw-bold text-info">{stats?.aging_breakdown?.length || 0}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <h6 className="text-muted mb-2">Active Payers</h6>
              <h2 className="fw-bold text-warning">{stats?.payer_breakdown?.length || 0}</h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Card className="shadow-sm">
            <Card.Body>
              <h5 className="mb-3">Claims by Aging Bucket</h5>
              {stats?.aging_breakdown && stats.aging_breakdown.length > 0 ? (
                <Pie data={agingBucketData} />
              ) : (
                <p className="text-muted text-center">No data available</p>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm">
            <Card.Body>
              <h5 className="mb-3">Top 10 Payers by Balance</h5>
              {stats?.payer_breakdown && stats.payer_breakdown.length > 0 ? (
                <Bar data={payerData} options={{ indexAxis: 'y' as const, responsive: true }} />
              ) : (
                <p className="text-muted text-center">No data available</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={12}>
          <Card className="shadow-sm">
            <Card.Body>
              <h5 className="mb-3">Agent Workload</h5>
              {stats?.agent_workload && stats.agent_workload.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Agent</th>
                        <th>Claims</th>
                        <th>Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.agent_workload.map((agent: any, index: number) => (
                        <tr key={index}>
                          <td>{agent.agent}</td>
                          <td>{agent.claims}</td>
                          <td>${agent.balance?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted text-center">No agent workload data available</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
