import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, ProgressBar, Table } from 'react-bootstrap';

const Upload: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const recentUploads = [
    { id: 1, filename: 'claims_batch_oct_2024.csv', records: 1247, date: '2024-10-22 10:45', status: 'Success' },
    { id: 2, filename: 'patient_data_update.csv', records: 892, date: '2024-10-21 14:30', status: 'Success' },
    { id: 3, filename: 'billing_codes_sept.csv', records: 534, date: '2024-10-20 09:15', status: 'Success' },
    { id: 4, filename: 'insurance_claims.csv', records: 2103, date: '2024-10-19 16:20', status: 'Failed' },
  ];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUploadStatus('');
    }
  };

  const handleUpload = () => {
    if (!selectedFile) {
      setUploadStatus('Please select a file first');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadStatus('Upload successful! File processed.');
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const getStatusBadge = (status: string) => {
    return status === 'Success' 
      ? <span className="badge bg-success">Success</span>
      : <span className="badge bg-danger">Failed</span>;
  };

  return (
    <div style={{ background: '#f5f7fa', minHeight: '100vh', paddingBottom: '40px' }}>
      <Container fluid style={{ padding: '30px' }}>
        <h4 className="mb-4" style={{ fontWeight: '600', color: '#2c3e50' }}>
          <i className="fas fa-upload me-2"></i>
          File Upload Center
        </h4>

        <Row className="mb-4">
          <Col lg={8} className="mx-auto">
            <Card style={{
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              background: 'white'
            }}>
              <Card.Body className="p-5">
                <div className="text-center mb-4">
                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: '#e3f2fd',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '20px'
                  }}>
                    <i className="fas fa-cloud-upload-alt fa-3x" style={{ color: '#1976d2' }}></i>
                  </div>
                  <h5 style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '10px' }}>
                    Upload Claims Data
                  </h5>
                  <p style={{ color: '#6c757d', fontSize: '14px' }}>
                    Select a CSV file to import claims, patient data, or billing information
                  </p>
                </div>

                <Form>
                  <Form.Group className="mb-4">
                    <div style={{
                      border: '2px dashed #dee2e6',
                      borderRadius: '8px',
                      padding: '40px',
                      textAlign: 'center',
                      background: '#fafafa',
                      cursor: 'pointer'
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        setSelectedFile(e.dataTransfer.files[0]);
                      }
                    }}>
                      <i className="fas fa-file-csv fa-3x mb-3" style={{ color: '#6c757d', opacity: 0.5 }}></i>
                      <div>
                        <Form.Control
                          type="file"
                          accept=".csv,.xlsx"
                          onChange={handleFileSelect}
                          style={{ display: 'none' }}
                          id="fileInput"
                        />
                        <label htmlFor="fileInput" style={{ cursor: 'pointer' }}>
                          <Button variant="outline-primary" as="span" style={{ borderRadius: '6px' }}>
                            <i className="fas fa-folder-open me-2"></i>
                            Choose File
                          </Button>
                        </label>
                        <p style={{ marginTop: '10px', color: '#6c757d', fontSize: '13px', marginBottom: 0 }}>
                          or drag and drop files here
                        </p>
                      </div>
                    </div>
                    {selectedFile && (
                      <div className="mt-3 p-3" style={{ background: '#e3f2fd', borderRadius: '6px' }}>
                        <div className="d-flex align-items-center justify-content-between">
                          <div>
                            <i className="fas fa-file-csv me-2" style={{ color: '#1976d2' }}></i>
                            <strong>{selectedFile.name}</strong>
                            <span className="ms-2" style={{ color: '#6c757d', fontSize: '13px' }}>
                              ({(selectedFile.size / 1024).toFixed(2)} KB)
                            </span>
                          </div>
                          <Button 
                            variant="link" 
                            size="sm" 
                            className="text-danger"
                            onClick={() => setSelectedFile(null)}
                          >
                            <i className="fas fa-times"></i>
                          </Button>
                        </div>
                      </div>
                    )}
                  </Form.Group>

                  {isUploading && (
                    <div className="mb-4">
                      <div className="d-flex justify-content-between mb-2">
                        <span style={{ fontSize: '13px', color: '#6c757d' }}>Uploading...</span>
                        <span style={{ fontSize: '13px', fontWeight: '600' }}>{uploadProgress}%</span>
                      </div>
                      <ProgressBar now={uploadProgress} variant="primary" style={{ height: '10px' }} />
                    </div>
                  )}

                  {uploadStatus && (
                    <Alert 
                      variant={uploadStatus.includes('successful') ? 'success' : 'danger'} 
                      className="mb-4"
                      style={{ borderRadius: '6px' }}
                    >
                      {uploadStatus}
                    </Alert>
                  )}

                  <div className="d-grid gap-2">
                    <Button 
                      style={{
                        background: '#1976d2',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '12px',
                        fontWeight: '500',
                        fontSize: '16px'
                      }}
                      disabled={!selectedFile || isUploading}
                      onClick={handleUpload}
                    >
                      <i className="fas fa-upload me-2"></i>
                      {isUploading ? 'Uploading...' : 'Upload File'}
                    </Button>
                  </div>
                </Form>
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
                  <i className="fas fa-history me-2" style={{ color: '#1976d2' }}></i>
                  Recent Uploads
                </h6>
                <Table hover responsive style={{ fontSize: '13px', marginBottom: 0 }}>
                  <thead style={{ background: '#f8f9fa' }}>
                    <tr>
                      <th>ID</th>
                      <th>Filename</th>
                      <th>Records</th>
                      <th>Upload Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUploads.map((upload) => (
                      <tr key={upload.id}>
                        <td>{upload.id}</td>
                        <td>
                          <i className="fas fa-file-csv me-2" style={{ color: '#1976d2' }}></i>
                          {upload.filename}
                        </td>
                        <td>{upload.records.toLocaleString()}</td>
                        <td>{upload.date}</td>
                        <td>{getStatusBadge(upload.status)}</td>
                        <td>
                          <Button size="sm" variant="outline-primary" style={{ borderRadius: '4px', fontSize: '12px' }}>
                            <i className="fas fa-eye me-1"></i>
                            View
                          </Button>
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

export default Upload;
