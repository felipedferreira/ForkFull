using System.ComponentModel.DataAnnotations;

namespace ForkFull.Web.Features.Accounts.Register.Http;

// A class, not a record: a record's ToString() would print the password.
// [Required] only documents the fields. The handler checks them, so every problem is reported together.
internal sealed class RegisterRequest
{
    [Required]
    public string? FirstName { get; init; }

    [Required]
    public string? LastName { get; init; }

    [Required]
    public string? Email { get; init; }

    [Required]
    public string? Username { get; init; }

    [Required]
    public string? Password { get; init; }
}
