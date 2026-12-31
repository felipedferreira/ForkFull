using ForkFull.Web.Features.Accounts.Register.Application;

namespace ForkFull.Web.Features.Accounts.Register.Http;

// Translates the HTTP request into the message the handler takes.
internal static class RegisterMapper
{
    public static RegisterCommand ToCommand(this RegisterRequest request) =>
        new(request.Email, request.Username, request.Password);
}
