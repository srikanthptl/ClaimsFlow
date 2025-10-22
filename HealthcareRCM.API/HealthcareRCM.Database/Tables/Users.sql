CREATE TABLE [dbo].[Users]
(
    [Id] INT IDENTITY(1,1) NOT NULL,
    [Username] NVARCHAR(50) NOT NULL,
    [Email] NVARCHAR(120) NOT NULL,
    [PasswordHash] NVARCHAR(256) NOT NULL,
    [FirstName] NVARCHAR(50) NULL,
    [LastName] NVARCHAR(50) NULL,
    [Role] NVARCHAR(20) NOT NULL DEFAULT 'Agent',
    [IsActive] BIT NOT NULL DEFAULT 1,
    [LastLogin] DATETIME2 NULL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] INT NULL,
    
    CONSTRAINT [PK_Users] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [UK_Users_Username] UNIQUE NONCLUSTERED ([Username] ASC),
    CONSTRAINT [UK_Users_Email] UNIQUE NONCLUSTERED ([Email] ASC),
    CONSTRAINT [FK_Users_CreatedBy] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Users]([Id]),
    CONSTRAINT [CK_Users_Role] CHECK ([Role] IN ('Admin', 'Agent', 'Manager'))
);
GO

CREATE NONCLUSTERED INDEX [IX_Users_Role] 
    ON [dbo].[Users]([Role] ASC);
GO

CREATE NONCLUSTERED INDEX [IX_Users_IsActive] 
    ON [dbo].[Users]([IsActive] ASC);
GO
