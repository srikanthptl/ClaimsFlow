CREATE PROCEDURE [dbo].[usp_GetPayerBreakdown]
    @TopN INT = 10
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT TOP (@TopN)
        Payer,
        COUNT(*) AS ClaimCount,
        SUM(Balance) AS Balance,
        AVG(Balance) AS AverageBalance
    FROM [dbo].[Claims]
    WHERE Payer IS NOT NULL
    GROUP BY Payer
    ORDER BY SUM(Balance) DESC;
END
GO
