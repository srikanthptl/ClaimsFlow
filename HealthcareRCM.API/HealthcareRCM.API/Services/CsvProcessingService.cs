using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;
using HealthcareRCM.API.Models;

namespace HealthcareRCM.API.Services
{
    public class CsvProcessingService : ICsvProcessingService
    {
        public async Task<List<Claim>> ProcessCsvFile(Stream fileStream)
        {
            var claims = new List<Claim>();

            using (var reader = new StreamReader(fileStream))
            using (var csv = new CsvReader(reader, new CsvConfiguration(CultureInfo.InvariantCulture)
            {
                HeaderValidated = null,
                MissingFieldFound = null,
                PrepareHeaderForMatch = args => args.Header.ToLower().Trim()
            }))
            {
                await csv.ReadAsync();
                csv.ReadHeader();
                var headers = csv.HeaderRecord?.Select(h => h.ToLower().Trim()).ToList() ?? new List<string>();

                var claimIdColumn = FindColumn(headers, new[] { "claimid", "claim id", "claim_id", "clainnumber" });
                var payerColumn = FindColumn(headers, new[] { "payer", "payername", "payer name", "insurance" });
                var balanceColumn = FindColumn(headers, new[] { "balance", "amount", "outstanding", "balance due" });
                var agingColumn = FindColumn(headers, new[] { "agingdays", "aging days", "aging_days", "days", "age" });
                var statusColumn = FindColumn(headers, new[] { "status", "claimstatus", "claim status", "state" });

                if (string.IsNullOrEmpty(claimIdColumn) || string.IsNullOrEmpty(payerColumn) ||
                    string.IsNullOrEmpty(balanceColumn) || string.IsNullOrEmpty(agingColumn))
                {
                    throw new Exception("Required columns not found in CSV");
                }

                while (await csv.ReadAsync())
                {
                    try
                    {
                        var claimId = csv.GetField(claimIdColumn) ?? "";
                        var payer = csv.GetField(payerColumn) ?? "";
                        var balanceStr = csv.GetField(balanceColumn) ?? "0";
                        var agingStr = csv.GetField(agingColumn) ?? "0";
                        var status = string.IsNullOrEmpty(statusColumn) ? "Pending" : csv.GetField(statusColumn) ?? "Pending";

                        balanceStr = balanceStr.Replace("$", "").Replace(",", "").Trim();
                        if (!decimal.TryParse(balanceStr, out var balance))
                            balance = 0;

                        if (!int.TryParse(agingStr, out var agingDays))
                            agingDays = 0;

                        var agingBucket = CategorizeAgingBucket(agingDays);
                        var assignedAgent = AssignAgent(balance, agingDays, payer);

                        claims.Add(new Claim
                        {
                            ClaimId = claimId,
                            Payer = payer,
                            Balance = balance,
                            AgingDays = agingDays,
                            Status = status,
                            AgingBucket = agingBucket,
                            AssignedAgent = assignedAgent,
                            CreatedAt = DateTime.UtcNow,
                            LastUpdated = DateTime.UtcNow
                        });
                    }
                    catch
                    {
                        continue;
                    }
                }
            }

            return claims;
        }

        public string CategorizeAgingBucket(int agingDays)
        {
            if (agingDays <= 30) return "0-30";
            if (agingDays <= 60) return "31-60";
            if (agingDays <= 90) return "61-90";
            if (agingDays <= 120) return "91-120";
            return ">120";
        }

        public string AssignAgent(decimal balance, int agingDays, string payer)
        {
            var payerLower = payer.ToLower();

            if (balance > 1000)
                return "SeniorAgent";

            if (agingDays > 90)
                return "EscalationTeam";

            if (payerLower.Contains("medicare") || payerLower.Contains("medicaid"))
                return "GovSpecialist";

            return "GeneralAgent";
        }

        private string FindColumn(List<string> headers, string[] possibleNames)
        {
            foreach (var name in possibleNames)
            {
                var match = headers.FirstOrDefault(h => h.Contains(name.ToLower()));
                if (match != null)
                    return match;
            }
            return string.Empty;
        }
    }
}
