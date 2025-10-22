CREATE PROCEDURE [dbo].[usp_GetAgentWorkload]
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        COALESCE(AssignedAgent, 'Unassigned') AS Agent,
        COUNT(*) AS Claims,
        SUM(Balance) AS Balance,
        AVG(Balance) AS AverageBalance,
        COUNT(CASE WHEN Status = 'Pending' THEN 1 END) AS PendingClaims,
        COUNT(CASE WHEN Status = 'In Progress' THEN 1 END) AS InProgressClaims
    FROM [dbo].[Claims]
    GROUP BY AssignedAgent
    ORDER BY SUM(Balance) DESC;
END
GO
