CREATE PROCEDURE [dbo].[usp_GetDashboardStats]
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        COUNT(*) AS TotalClaims,
        SUM(Balance) AS TotalBalance,
        AVG(Balance) AS AverageBalance,
        MAX(DaysOld) AS MaxDaysOld
    FROM [dbo].[Claims];
END
GO
