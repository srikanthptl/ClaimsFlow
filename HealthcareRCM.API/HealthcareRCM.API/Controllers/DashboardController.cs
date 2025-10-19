using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HealthcareRCM.API.Data;

namespace HealthcareRCM.API.Controllers
{
    [ApiController]
    [Route("api/dashboard")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var totalClaims = await _context.Claims.CountAsync();
            var totalBalance = await _context.Claims.SumAsync(c => c.Balance);

            var agingBreakdown = await _context.Claims
                .GroupBy(c => c.AgingBucket)
                .Select(g => new { bucket = g.Key, count = g.Count(), balance = g.Sum(c => c.Balance) })
                .ToListAsync();

            var payerBreakdown = await _context.Claims
                .GroupBy(c => c.Payer)
                .Select(g => new { payer = g.Key, count = g.Count(), balance = g.Sum(c => c.Balance) })
                .OrderByDescending(x => x.balance)
                .Take(10)
                .ToListAsync();

            var statusBreakdown = await _context.Claims
                .GroupBy(c => c.Status)
                .Select(g => new { status = g.Key, count = g.Count() })
                .ToListAsync();

            var agentWorkload = await _context.Claims
                .GroupBy(c => c.AssignedAgent)
                .Select(g => new { agent = g.Key, claims = g.Count(), balance = g.Sum(c => c.Balance) })
                .OrderByDescending(x => x.claims)
                .ToListAsync();

            return Ok(new
            {
                total_claims = totalClaims,
                total_balance = totalBalance,
                aging_breakdown = agingBreakdown,
                payer_breakdown = payerBreakdown,
                status_breakdown = statusBreakdown,
                agent_workload = agentWorkload
            });
        }
    }
}
