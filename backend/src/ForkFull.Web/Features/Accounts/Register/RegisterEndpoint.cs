using ForkFull.Web.Features.Accounts.Register.Requests;
using ForkFull.Web.Features.Accounts.Register.Responses;
using Mediator;
using Microsoft.AspNetCore.Http.HttpResults;

namespace ForkFull.Web.Features.Accounts.Register;

// Translates between HTTP and the handler. The logic is in RegisterHandler.
internal static class RegisterEndpoint
{
    public static void MapRegister(this IEndpointRouteBuilder routes) =>
        routes.MapPost("/api/accounts", Register)
            .WithName("RegisterAccount")
            .WithTags("Accounts")
            .WithSummary("Register an account")
            .WithDescription(
                "Creates an account from an email, a username and a password. Does not sign the user in. "
                + "A 409 answer has a code: email-taken or username-taken.")
            .ProducesProblem(StatusCodes.Status409Conflict);

    private static async Task<Results<Created<RegisterResponse>, ValidationProblem, ProblemHttpResult>> Register(
        RegisterRequest request, ISender sender, CancellationToken cancellationToken)
    {
        return await sender.Send(request.ToCommand(), cancellationToken) switch
        {
            RegisterResult.Created created =>
                TypedResults.Created((string?)null, new RegisterResponse(created.Id, created.Username)),
            RegisterResult.Invalid invalid => TypedResults.ValidationProblem(invalid.Errors),
            RegisterResult.EmailTaken => Taken("email-taken", "An account already uses that email."),
            RegisterResult.UsernameTaken => Taken("username-taken", "That username is taken."),
            var other => throw new InvalidOperationException($"Unexpected result: {other.GetType().Name}."),
        };
    }

    private static ProblemHttpResult Taken(string code, string title) => TypedResults.Problem(
        title: title,
        statusCode: StatusCodes.Status409Conflict,
        extensions: new Dictionary<string, object?> { ["code"] = code });
}
