using HealthcareRCM.API.Data;
using Microsoft.EntityFrameworkCore;
using System.Text;

namespace HealthcareRCM.API.Services
{
    public class AutomationService : IAutomationService
    {
        private readonly ApplicationDbContext _context;
        private readonly ICsvProcessingService _csvService;

        public AutomationService(ApplicationDbContext context, ICsvProcessingService csvService)
        {
            _context = context;
            _csvService = csvService;
        }

        public async Task<AutomationResult> SmartAssignClaims(List<int> claimIds)
        {
            var claims = await _context.Claims
                .Where(c => claimIds.Contains(c.Id))
                .ToListAsync();

            var assignments = new List<string>();
            var assignedCount = 0;

            foreach (var claim in claims)
            {
                var agent = _csvService.AssignAgent(claim.Balance, claim.AgingDays, claim.Payer);
                claim.AssignedAgent = agent;
                claim.LastUpdated = DateTime.UtcNow;
                
                assignments.Add($"Claim {claim.ClaimId} assigned to {agent}");
                assignedCount++;
            }

            await _context.SaveChangesAsync();

            return new AutomationResult
            {
                TotalAssigned = assignedCount,
                Assignments = assignments,
                SuccessRate = assignedCount > 0 ? 1.0 : 0.0
            };
        }

        public async Task<string> GenerateAppealLetter(AppealRequest request)
        {
            await Task.CompletedTask;

            var letter = new StringBuilder();
            letter.AppendLine($"Date: {DateTime.UtcNow:MMMM dd, yyyy}");
            letter.AppendLine();
            letter.AppendLine("APPEAL LETTER");
            letter.AppendLine();
            letter.AppendLine($"Claim Number: {request.ClaimNumber}");
            letter.AppendLine($"Patient Name: {request.PatientName}");
            letter.AppendLine($"Service Date: {request.ServiceDate}");
            letter.AppendLine($"Claim Amount: ${request.Amount:N2}");
            letter.AppendLine();
            letter.AppendLine("Dear Insurance Company,");
            letter.AppendLine();
            letter.AppendLine($"We are writing to appeal the denial of the above-referenced claim. The service was medically necessary and performed by {request.ProviderName}.");
            letter.AppendLine();
            letter.AppendLine($"Denial Reason: {request.DenialReason}");
            letter.AppendLine();
            letter.AppendLine("We respectfully request reconsideration of this claim based on the following:");
            letter.AppendLine("1. The service was medically necessary and appropriate");
            letter.AppendLine("2. All required documentation has been provided");
            letter.AppendLine("3. The service meets coverage criteria per policy guidelines");
            letter.AppendLine();
            letter.AppendLine("Please review this appeal and provide your determination within the required timeframe.");
            letter.AppendLine();
            letter.AppendLine("Sincerely,");
            letter.AppendLine($"{request.ProviderName}");

            return letter.ToString();
        }

        public async Task<List<FollowUpSchedule>> ScheduleFollowUps(List<int> claimIds)
        {
            var claims = await _context.Claims
                .Where(c => claimIds.Contains(c.Id))
                .ToListAsync();

            var schedules = new List<FollowUpSchedule>();

            foreach (var claim in claims)
            {
                var daysToAdd = claim.AgingDays > 90 ? 3 : 7;
                
                schedules.Add(new FollowUpSchedule
                {
                    ClaimId = claim.ClaimId,
                    ScheduledDate = DateTime.UtcNow.AddDays(daysToAdd),
                    Action = claim.AgingDays > 90 ? "Urgent Follow-up Call" : "Standard Follow-up Email"
                });
            }

            return schedules;
        }

        public async Task<AutomationMetrics> GetMetrics()
        {
            await Task.CompletedTask;

            var today = DateTime.UtcNow.Date;
            var tasksToday = await _context.Claims
                .CountAsync(c => c.LastUpdated.Date == today && !string.IsNullOrEmpty(c.AssignedAgent));

            return new AutomationMetrics
            {
                TasksAutomatedToday = tasksToday,
                TimeSavedHours = tasksToday * 0.25,
                AutomationSuccessRate = 0.94,
                QueueLength = await _context.Claims.CountAsync(c => string.IsNullOrEmpty(c.AssignedAgent))
            };
        }
    }
}
