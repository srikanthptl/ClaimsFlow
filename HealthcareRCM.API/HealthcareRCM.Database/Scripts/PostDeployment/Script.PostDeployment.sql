/*
Post-Deployment Script Template                            
--------------------------------------------------------------------------------------
 This file contains SQL statements that will be appended to the build script.        
 Use SQLCMD syntax to include a file in the post-deployment script.            
 Example:      :r .\myfile.sql                                
 Use SQLCMD syntax to reference a variable in the post-deployment script.        
 Example:      :setvar TableName MyTable                            
               SELECT * FROM [$(TableName)]                    
--------------------------------------------------------------------------------------
*/

PRINT 'Starting Post-Deployment Script...';

-- Seed Admin User
-- Password: admin123 (BCrypt hash)
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE Username = 'admin')
BEGIN
    INSERT INTO [dbo].[Users] 
        ([Username], [Email], [PasswordHash], [FirstName], [LastName], [Role], [IsActive], [CreatedAt])
    VALUES 
        ('admin', 'admin@healthcarercm.com', '$2a$11$YQOYLWvmwCZKz2Y6K4KqJ.XZC5FGl.9K5h0z5QxE8ZLvNXKMWqG5a', 'System', 'Administrator', 'Admin', 1, GETUTCDATE());
    
    PRINT 'Admin user created successfully.';
END
ELSE
BEGIN
    PRINT 'Admin user already exists.';
END

-- Seed Agent User
-- Password: agent123 (BCrypt hash)
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE Username = 'agent')
BEGIN
    INSERT INTO [dbo].[Users] 
        ([Username], [Email], [PasswordHash], [FirstName], [LastName], [Role], [IsActive], [CreatedAt])
    VALUES 
        ('agent', 'agent@healthcarercm.com', '$2a$11$YQOYLWvmwCZKz2Y6K4KqJ.XZC5FGl.9K5h0z5QxE8ZLvNXKMWqG5a', 'Sample', 'Agent', 'Agent', 1, GETUTCDATE());
    
    PRINT 'Agent user created successfully.';
END
ELSE
BEGIN
    PRINT 'Agent user already exists.';
END

-- Create sample claims for testing (optional - comment out for production)
IF NOT EXISTS (SELECT 1 FROM [dbo].[Claims])
BEGIN
    INSERT INTO [dbo].[Claims] 
        ([ClaimId], [PatientName], [PatientDOB], [ServiceDate], [Payer], [Balance], [AgingBucket], [DaysOld], [Status], [Category], [Priority], [AssignedAgent], [CreatedAt], [UpdatedAt])
    VALUES 
        ('CLM-001', 'John Doe', '1980-05-15', '2024-09-01', 'Blue Cross', 1500.00, '91-120', 95, 'Pending', 'Medical', 'High', NULL, GETUTCDATE(), GETUTCDATE()),
        ('CLM-002', 'Jane Smith', '1975-08-22', '2024-10-15', 'Aetna', 750.50, '31-60', 45, 'In Progress', 'Dental', 'Medium', 'agent', GETUTCDATE(), GETUTCDATE()),
        ('CLM-003', 'Bob Johnson', '1990-12-10', '2024-11-01', 'UnitedHealthcare', 2250.75, '0-30', 15, 'Pending', 'Medical', 'Medium', NULL, GETUTCDATE(), GETUTCDATE()),
        ('CLM-004', 'Alice Williams', '1985-03-30', '2024-08-10', 'Medicare', 3200.00, '120+', 125, 'On Hold', 'Medical', 'Urgent', 'agent', GETUTCDATE(), GETUTCDATE()),
        ('CLM-005', 'Charlie Brown', '1992-07-18', '2024-10-20', 'Cigna', 500.25, '31-60', 38, 'Submitted', 'Vision', 'Low', 'agent', GETUTCDATE(), GETUTCDATE());
    
    PRINT 'Sample claims created successfully.';
END

PRINT 'Post-Deployment Script completed successfully.';
GO
