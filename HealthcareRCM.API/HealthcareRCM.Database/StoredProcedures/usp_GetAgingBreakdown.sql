CREATE PROCEDURE [dbo].[usp_GetAgingBreakdown]
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        AgingBucket AS Bucket,
        COUNT(*) AS Count,
        SUM(Balance) AS TotalBalance
    FROM [dbo].[Claims]
    WHERE AgingBucket IS NOT NULL
    GROUP BY AgingBucket
    ORDER BY 
        CASE AgingBucket
            WHEN '0-30' THEN 1
            WHEN '31-60' THEN 2
            WHEN '61-90' THEN 3
            WHEN '91-120' THEN 4
            WHEN '120+' THEN 5
            ELSE 6
        END;
END
GO
