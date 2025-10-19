using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HealthcareRCM.API.Data;
using HealthcareRCM.API.Models;
using HealthcareRCM.API.Services;
using System.Text;

namespace HealthcareRCM.API.Controllers
{
    [ApiController]
    [Route("api/claims")]
    [Authorize]
    public class ClaimsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ICsvProcessingService _csvService;

        public ClaimsController(ApplicationDbContext context, ICsvProcessingService csvService)
        {
            _context = context;
            _csvService = csvService;
        }

        [HttpPost("upload-csv")]
        public async Task<IActionResult> UploadCsv(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { message = "No file uploaded" });
            }

            try
            {
                using var stream = file.OpenReadStream();
                var claims = await _csvService.ProcessCsvFile(stream);

                var addedCount = 0;
                var updatedCount = 0;

                foreach (var claim in claims)
                {
                    var existing = await _context.Claims
                        .FirstOrDefaultAsync(c => c.ClaimId == claim.ClaimId);

                    if (existing == null)
                    {
                        _context.Claims.Add(claim);
                        addedCount++;
                    }
                    else
                    {
                        existing.Payer = claim.Payer;
                        existing.Balance = claim.Balance;
                        existing.AgingDays = claim.AgingDays;
                        existing.Status = claim.Status;
                        existing.AgingBucket = claim.AgingBucket;
                        existing.AssignedAgent = claim.AssignedAgent;
                        existing.LastUpdated = DateTime.UtcNow;
                        updatedCount++;
                    }
                }

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    message = "CSV processed successfully",
                    claims_added = addedCount,
                    claims_updated = updatedCount,
                    total_processed = claims.Count
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = $"Error processing CSV: {ex.Message}" });
            }
        }

        [HttpGet]
        public async Task<ActionResult<List<Claim>>> GetClaims(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 50)
        {
            var skip = (page - 1) * pageSize;
            var claims = await _context.Claims
                .OrderByDescending(c => c.CreatedAt)
                .Skip(skip)
                .Take(pageSize)
                .ToListAsync();

            return Ok(claims);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateClaim(int id, [FromBody] UpdateClaimRequest request)
        {
            var claim = await _context.Claims.FindAsync(id);
            if (claim == null)
            {
                return NotFound();
            }

            if (!string.IsNullOrEmpty(request.Status))
            {
                claim.Status = request.Status;
            }

            if (!string.IsNullOrEmpty(request.Remarks))
            {
                claim.Remarks = request.Remarks;
            }

            claim.LastUpdated = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(claim);
        }

        [HttpGet("export-csv")]
        public async Task<IActionResult> ExportCsv()
        {
            var claims = await _context.Claims.ToListAsync();

            var csv = new StringBuilder();
            csv.AppendLine("ClaimID,Payer,Balance,AgingDays,Status,AgingBucket,AssignedAgent,Remarks");

            foreach (var claim in claims)
            {
                csv.AppendLine($"{claim.ClaimId},{claim.Payer},{claim.Balance},{claim.AgingDays},{claim.Status},{claim.AgingBucket},{claim.AssignedAgent},{claim.Remarks}");
            }

            var bytes = Encoding.UTF8.GetBytes(csv.ToString());
            return File(bytes, "text/csv", "claims_export.csv");
        }
    }

    public class UpdateClaimRequest
    {
        public string? Status { get; set; }
        public string? Remarks { get; set; }
    }
}
