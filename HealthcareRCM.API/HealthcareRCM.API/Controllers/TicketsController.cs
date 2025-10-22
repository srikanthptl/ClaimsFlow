using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HealthcareRCM.API.Data;
using HealthcareRCM.API.Models;

namespace HealthcareRCM.API.Controllers
{
    [ApiController]
    [Route("api/tickets")]
    [Authorize]
    public class TicketsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TicketsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<List<Ticket>>> GetTickets()
        {
            var tickets = await _context.Tickets
                .Include(t => t.AssignedAgent)
                .Include(t => t.Creator)
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            return Ok(tickets);
        }

        [HttpPost]
        public async Task<ActionResult<Ticket>> CreateTicket([FromBody] CreateTicketRequest request)
        {
            var username = User.Identity?.Name ?? "";
            
            var ticketNumber = $"TKT-{DateTime.UtcNow:yyyyMMdd}-{new Random().Next(1000, 9999)}";

            var ticket = new Ticket
            {
                TicketNumber = ticketNumber,
                Title = request.Title,
                Description = request.Description,
                Priority = request.Priority,
                Status = "open",
                Category = request.Category,
                CreatedBy = username,
                EstimatedHours = request.EstimatedHours,
                DueDate = request.DueDate,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Tickets.Add(ticket);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTickets), new { id = ticket.Id }, ticket);
        }

        [HttpPost("{id}/assign")]
        public async Task<IActionResult> AssignTicket(int id, [FromBody] AssignTicketRequest request)
        {
            var ticket = await _context.Tickets.FindAsync(id);
            if (ticket == null)
            {
                return NotFound();
            }

            var assignerUsername = User.Identity?.Name ?? "";
            
            ticket.AssignedTo = request.AssignedTo;
            ticket.AssignedBy = assignerUsername;
            ticket.Status = "in_progress";
            ticket.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(ticket);
        }

        [HttpPost("bulk-assign")]
        public async Task<IActionResult> BulkAssignTickets([FromBody] BulkAssignRequest request)
        {
            var tickets = await _context.Tickets
                .Where(t => request.TicketIds.Contains(t.Id))
                .ToListAsync();

            var assignerUsername = User.Identity?.Name ?? "";

            foreach (var ticket in tickets)
            {
                ticket.AssignedTo = request.AssignedTo;
                ticket.AssignedBy = assignerUsername;
                ticket.Status = "in_progress";
                ticket.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = $"Assigned {tickets.Count} tickets to {request.AssignedTo}" });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTicket(int id, [FromBody] UpdateTicketRequest request)
        {
            var ticket = await _context.Tickets.FindAsync(id);
            if (ticket == null)
            {
                return NotFound();
            }

            if (!string.IsNullOrEmpty(request.Status))
            {
                ticket.Status = request.Status;
                if (request.Status == "resolved" || request.Status == "closed")
                {
                    ticket.ResolvedAt = DateTime.UtcNow;
                }
            }

            if (request.ActualHours.HasValue)
                ticket.ActualHours = request.ActualHours.Value;

            if (!string.IsNullOrEmpty(request.ResolutionNotes))
                ticket.ResolutionNotes = request.ResolutionNotes;

            ticket.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(ticket);
        }

        [HttpGet("workload")]
        public async Task<IActionResult> GetAgentWorkload()
        {
            var workload = await _context.Tickets
                .Where(t => t.AssignedTo != null && t.Status != "closed" && t.Status != "resolved")
                .GroupBy(t => t.AssignedTo)
                .Select(g => new
                {
                    agent = g.Key,
                    active_tickets = g.Count(),
                    critical = g.Count(t => t.Priority == "critical"),
                    high = g.Count(t => t.Priority == "high"),
                    medium = g.Count(t => t.Priority == "medium"),
                    low = g.Count(t => t.Priority == "low")
                })
                .ToListAsync();

            return Ok(workload);
        }

        [HttpGet("metrics")]
        public async Task<IActionResult> GetTicketMetrics()
        {
            var totalTickets = await _context.Tickets.CountAsync();
            var pendingAssignments = await _context.Tickets.CountAsync(t => t.AssignedTo == null);
            
            var today = DateTime.UtcNow.Date;
            var assignmentsToday = await _context.Tickets
                .CountAsync(t => t.AssignedBy != null && t.UpdatedAt.Date == today);

            var resolvedTickets = await _context.Tickets
                .Where(t => t.ResolvedAt != null && t.CreatedAt != null)
                .ToListAsync();

            var avgResponseTime = 0.0;
            if (resolvedTickets.Any())
            {
                var totalHours = resolvedTickets
                    .Where(t => t.ResolvedAt.HasValue)
                    .Sum(t => (t.ResolvedAt!.Value - t.CreatedAt).TotalHours);
                avgResponseTime = Math.Round(totalHours / resolvedTickets.Count, 1);
            }

            return Ok(new
            {
                total_tickets = totalTickets,
                pending_assignments = pendingAssignments,
                assignments_today = assignmentsToday,
                avg_response_time = avgResponseTime
            });
        }
    }

    public class CreateTicketRequest
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = "medium";
        public string Category { get; set; } = string.Empty;
        public double? EstimatedHours { get; set; }
        public DateTime? DueDate { get; set; }
    }

    public class AssignTicketRequest
    {
        public string AssignedTo { get; set; } = string.Empty;
    }

    public class BulkAssignRequest
    {
        public List<int> TicketIds { get; set; } = new();
        public string AssignedTo { get; set; } = string.Empty;
    }

    public class UpdateTicketRequest
    {
        public string? Status { get; set; }
        public double? ActualHours { get; set; }
        public string? ResolutionNotes { get; set; }
    }
}
