using HealthcareRCM.API.Models;

namespace HealthcareRCM.API.Services
{
    public interface ICsvProcessingService
    {
        Task<List<Claim>> ProcessCsvFile(Stream fileStream);
        string CategorizeAgingBucket(int agingDays);
        string AssignAgent(decimal balance, int agingDays, string payer);
    }
}
