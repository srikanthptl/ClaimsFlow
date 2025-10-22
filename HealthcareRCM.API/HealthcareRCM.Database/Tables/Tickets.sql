CREATE TABLE [dbo].[Tickets]
(
    [Id] INT IDENTITY(1,1) NOT NULL,
    [TicketNumber] NVARCHAR(20) NOT NULL,
    [Title] NVARCHAR(200) NOT NULL,
    [Description] NVARCHAR(MAX) NULL,
    [ClaimId] NVARCHAR(50) NULL,
    [TicketType] NVARCHAR(50) NOT NULL DEFAULT 'General',
    [Status] NVARCHAR(20) NOT NULL DEFAULT 'Open',
    [Priority] NVARCHAR(20) NOT NULL DEFAULT 'Medium',
    [Category] NVARCHAR(50) NOT NULL,
    [AssignedTo] NVARCHAR(50) NULL,
    [AssignedBy] NVARCHAR(50) NULL,
    [CreatedBy] NVARCHAR(50) NOT NULL,
    [EstimatedHours] FLOAT NULL,
    [ActualHours] FLOAT NULL,
    [DueDate] DATETIME2 NULL,
    [ResolutionNotes] NVARCHAR(MAX) NULL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [ResolvedAt] DATETIME2 NULL,
    
    CONSTRAINT [PK_Tickets] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [UK_Tickets_TicketNumber] UNIQUE NONCLUSTERED ([TicketNumber] ASC),
    CONSTRAINT [CK_Tickets_Status] CHECK ([Status] IN ('Open', 'In Progress', 'Resolved', 'Closed', 'On Hold')),
    CONSTRAINT [CK_Tickets_Priority] CHECK ([Priority] IN ('Low', 'Medium', 'High', 'Urgent')),
    CONSTRAINT [CK_Tickets_TicketType] CHECK ([TicketType] IN ('General', 'Appeal', 'Follow-up', 'Escalation', 'Research'))
);
GO

CREATE NONCLUSTERED INDEX [IX_Tickets_Status] 
    ON [dbo].[Tickets]([Status] ASC);
GO

CREATE NONCLUSTERED INDEX [IX_Tickets_AssignedTo] 
    ON [dbo].[Tickets]([AssignedTo] ASC);
GO

CREATE NONCLUSTERED INDEX [IX_Tickets_ClaimId] 
    ON [dbo].[Tickets]([ClaimId] ASC);
GO

CREATE NONCLUSTERED INDEX [IX_Tickets_Priority] 
    ON [dbo].[Tickets]([Priority] ASC);
GO

CREATE NONCLUSTERED INDEX [IX_Tickets_CreatedBy] 
    ON [dbo].[Tickets]([CreatedBy] ASC);
GO
