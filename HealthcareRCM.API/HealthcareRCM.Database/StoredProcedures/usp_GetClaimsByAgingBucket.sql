CREATE PROCEDURE [dbo].[usp_GetClaimsByAgingBucket]
    @AgingBucket NVARCHAR(20) = NULL,
    @Status NVARCHAR(50) = NULL,
    @AssignedAgent NVARCHAR(50) = NULL,
    @PageNumber INT = 1,
    @PageSize INT = 50
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    SELECT 
        [Id],
        [ClaimId],
        [PatientName],
        [PatientDOB],
        [ServiceDate],
        [Payer],
        [Balance],
        [AgingBucket],
        [DaysOld],
        [Status],
        [Category],
        [Priority],
        [AssignedAgent],
        [LastActionDate],
        [Notes],
        [CreatedAt],
        [UpdatedAt]
    FROM [dbo].[Claims]
    WHERE 
        (@AgingBucket IS NULL OR AgingBucket = @AgingBucket)
        AND (@Status IS NULL OR Status = @Status)
        AND (@AssignedAgent IS NULL OR AssignedAgent = @AssignedAgent)
    ORDER BY [DaysOld] DESC, [Balance] DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
    
    SELECT COUNT(*) AS TotalRecords
    FROM [dbo].[Claims]
    WHERE 
        (@AgingBucket IS NULL OR AgingBucket = @AgingBucket)
        AND (@Status IS NULL OR Status = @Status)
        AND (@AssignedAgent IS NULL OR AssignedAgent = @AssignedAgent);
END
GO
