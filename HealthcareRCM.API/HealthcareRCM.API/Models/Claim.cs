using System.ComponentModel.DataAnnotations;

namespace HealthcareRCM.API.Models
{
    public class Claim
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string ClaimId { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string Payer { get; set; } = string.Empty;

        [Required]
        public decimal Balance { get; set; }

        [Required]
        public int AgingDays { get; set; }

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string AgingBucket { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string AssignedAgent { get; set; } = string.Empty;

        public string? Remarks { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    }
}
