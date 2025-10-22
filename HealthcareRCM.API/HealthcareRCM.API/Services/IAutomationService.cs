namespace HealthcareRCM.API.Services
{
    public interface IAutomationService
    {
        Task<AutomationResult> SmartAssignClaims(List<int> claimIds);
        Task<string> GenerateAppealLetter(AppealRequest request);
        Task<List<FollowUpSchedule>> ScheduleFollowUps(List<int> claimIds);
        Task<AutomationMetrics> GetMetrics();
    }

    public class AutomationResult
    {
        public int TotalAssigned { get; set; }
        public List<string> Assignments { get; set; } = new();
        public double SuccessRate { get; set; }
    }

    public class AppealRequest
    {
        public string ClaimNumber { get; set; } = string.Empty;
        public string ServiceDate { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public string ProviderName { get; set; } = string.Empty;
        public string DenialReason { get; set; } = string.Empty;
    }

    public class FollowUpSchedule
    {
        public string ClaimId { get; set; } = string.Empty;
        public DateTime ScheduledDate { get; set; }
        public string Action { get; set; } = string.Empty;
    }

    public class AutomationMetrics
    {
        public int TasksAutomatedToday { get; set; }
        public double TimeSavedHours { get; set; }
        public double AutomationSuccessRate { get; set; }
        public int QueueLength { get; set; }
    }
}
