using HealthcareRCM.API.DTOs;
using HealthcareRCM.API.Models;

namespace HealthcareRCM.API.Services
{
    public interface IAuthService
    {
        string HashPassword(string password);
        bool VerifyPassword(string password, string passwordHash);
        string GenerateJwtToken(User user);
        int? ValidateJwtToken(string token);
    }
}
