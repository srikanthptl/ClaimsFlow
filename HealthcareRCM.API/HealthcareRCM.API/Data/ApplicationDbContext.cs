using Microsoft.EntityFrameworkCore;
using HealthcareRCM.API.Models;

namespace HealthcareRCM.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Claim> Claims { get; set; }
        public DbSet<Ticket> Tickets { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasIndex(e => e.Username).IsUnique();
                entity.HasIndex(e => e.Email).IsUnique();

                entity.HasOne(e => e.Creator)
                    .WithMany(e => e.CreatedUsers)
                    .HasForeignKey(e => e.CreatedBy)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<Claim>(entity =>
            {
                entity.HasIndex(e => e.ClaimId).IsUnique();
                entity.Property(e => e.Balance).HasPrecision(18, 2);
            });

            modelBuilder.Entity<Ticket>(entity =>
            {
                entity.HasIndex(e => e.TicketNumber).IsUnique();

                entity.HasOne(e => e.AssignedAgent)
                    .WithMany(u => u.AssignedTickets)
                    .HasForeignKey(e => e.AssignedTo)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Assigner)
                    .WithMany(u => u.AssignedByTickets)
                    .HasForeignKey(e => e.AssignedBy)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Creator)
                    .WithMany(u => u.CreatedTickets)
                    .HasForeignKey(e => e.CreatedBy)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
