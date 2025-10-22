CREATE PROCEDURE [dbo].[usp_AssignClaimsToAgent]
    @AgentUsername NVARCHAR(50),
    @ClaimIds NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRANSACTION;
    
    BEGIN TRY
        UPDATE [dbo].[Claims]
        SET 
            AssignedAgent = @AgentUsername,
            UpdatedAt = GETUTCDATE(),
            Status = CASE WHEN Status = 'Pending' THEN 'In Progress' ELSE Status END
        WHERE ClaimId IN (SELECT value FROM STRING_SPLIT(@ClaimIds, ','));
        
        COMMIT TRANSACTION;
        
        SELECT @@ROWCOUNT AS ClaimsUpdated;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
        
        THROW;
    END CATCH
END
GO
