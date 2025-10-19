using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HealthcareRCM.API.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string Username { get; set; } = string.Empty;

        [MaxLength(100)]
        public string? Email { get; set; }

        [Required]
        [MaxLength(256)]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Role { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public DateTime? LastLogin { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public int? CreatedBy { get; set; }

        [ForeignKey("CreatedBy")]
        public User? Creator { get; set; }

        public ICollection<User> CreatedUsers { get; set; } = new List<User>();

        [InverseProperty("AssignedAgent")]
        public ICollection<Ticket> AssignedTickets { get; set; } = new List<Ticket>();

        [InverseProperty("Assigner")]
        public ICollection<Ticket> AssignedByTickets { get; set; } = new List<Ticket>();

        [InverseProperty("Creator")]
        public ICollection<Ticket> CreatedTickets { get; set; } = new List<Ticket>();
    }
}
