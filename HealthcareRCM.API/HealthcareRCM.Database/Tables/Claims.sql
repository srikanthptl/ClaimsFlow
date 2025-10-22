CREATE TABLE [dbo].[Claims]
(
    [Id] INT IDENTITY(1,1) NOT NULL,
    [ClaimId] NVARCHAR(50) NOT NULL,
    [PatientName] NVARCHAR(100) NOT NULL,
    [PatientDOB] DATE NULL,
    [ServiceDate] DATE NULL,
    [Payer] NVARCHAR(100) NULL,
    [Balance] DECIMAL(18,2) NOT NULL DEFAULT 0,
    [AgingBucket] NVARCHAR(20) NULL,
    [DaysOld] INT NULL,
    [Status] NVARCHAR(50) NOT NULL DEFAULT 'Pending',
    [Category] NVARCHAR(50) NULL,
    [Priority] NVARCHAR(20) NOT NULL DEFAULT 'Medium',
    [AssignedAgent] NVARCHAR(50) NULL,
    [LastActionDate] DATETIME2 NULL,
    [Notes] NVARCHAR(MAX) NULL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    
    CONSTRAINT [PK_Claims] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [UK_Claims_ClaimId] UNIQUE NONCLUSTERED ([ClaimId] ASC),
    CONSTRAINT [CK_Claims_Status] CHECK ([Status] IN ('Pending', 'In Progress', 'Submitted', 'Paid', 'Denied', 'On Hold')),
    CONSTRAINT [CK_Claims_Priority] CHECK ([Priority] IN ('Low', 'Medium', 'High', 'Urgent')),
    CONSTRAINT [CK_Claims_Balance] CHECK ([Balance] >= 0)
);
GO

CREATE NONCLUSTERED INDEX [IX_Claims_AgingBucket] 
    ON [dbo].[Claims]([AgingBucket] ASC);
GO

CREATE NONCLUSTERED INDEX [IX_Claims_AssignedAgent] 
    ON [dbo].[Claims]([AssignedAgent] ASC);
GO

CREATE NONCLUSTERED INDEX [IX_Claims_Status] 
    ON [dbo].[Claims]([Status] ASC);
GO

CREATE NONCLUSTERED INDEX [IX_Claims_Payer] 
    ON [dbo].[Claims]([Payer] ASC);
GO

CREATE NONCLUSTERED INDEX [IX_Claims_ServiceDate] 
    ON [dbo].[Claims]([ServiceDate] ASC);
GO
