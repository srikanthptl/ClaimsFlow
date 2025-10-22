using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using HealthcareRCM.API.Services;

namespace HealthcareRCM.API.Controllers
{
    [ApiController]
    [Route("api/automation")]
    [Authorize]
    public class AutomationController : ControllerBase
    {
        private readonly IAutomationService _automationService;

        public AutomationController(IAutomationService automationService)
        {
            _automationService = automationService;
        }

        [HttpPost("assign-claims")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> AssignClaims([FromBody] AssignClaimsRequest request)
        {
            try
            {
                var result = await _automationService.SmartAssignClaims(request.ClaimIds);
                
                return Ok(new
                {
                    success = true,
                    message = $"Successfully assigned {result.TotalAssigned} claims",
                    assignments = result.Assignments,
                    success_rate = result.SuccessRate
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        [HttpPost("generate-appeal")]
        public async Task<IActionResult> GenerateAppeal([FromBody] AppealRequest request)
        {
            try
            {
                var letter = await _automationService.GenerateAppealLetter(request);
                
                return Ok(new
                {
                    success = true,
                    appeal_letter = letter
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        [HttpPost("schedule-followups")]
        public async Task<IActionResult> ScheduleFollowups([FromBody] ScheduleFollowupsRequest request)
        {
            try
            {
                var schedules = await _automationService.ScheduleFollowUps(request.ClaimIds);
                
                return Ok(new
                {
                    success = true,
                    schedules = schedules,
                    total_scheduled = schedules.Count
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
        }

        [HttpGet("metrics")]
        public async Task<IActionResult> GetMetrics()
        {
            var metrics = await _automationService.GetMetrics();
            return Ok(metrics);
        }
    }

    public class AssignClaimsRequest
    {
        public List<int> ClaimIds { get; set; } = new();
    }

    public class ScheduleFollowupsRequest
    {
        public List<int> ClaimIds { get; set; } = new();
    }
}
