using ForkFull.Accounts;
using ForkFull.Profiles;
using ForkFull.Web.Features.Accounts.Register.Http;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
// A malformed request gets a 400 answer in Development too, instead of an exception.
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = false);

// Scoped, because handlers use scoped services such as Identity's. The default is singleton.
builder.Services.AddMediator((Mediator.MediatorOptions options) =>
{
    options.ServiceLifetime = ServiceLifetime.Scoped;
    options.GenerateTypesAsInternal = true;
    options.Assemblies = [typeof(Program)];
});

builder.Services.AddAccountsModule(builder.Configuration);
builder.Services.AddProfilesModule(builder.Configuration);

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

// On in Development unless Documentation:Enabled says otherwise. Other environments need Documentation:Enabled=true.
var documentationEnabled = builder.Configuration.GetValue<bool?>("Documentation:Enabled")
    ?? builder.Environment.IsDevelopment();

if (documentationEnabled)
{
    app.MapOpenApi();
    // No outside services: requests go straight to this API.
    app.MapScalarApiReference(options => options
        .DisableAgent()
        .DisableMcp()
        .DisableTelemetry()
        .HideClientButton()
        .HideDeveloperTools());
}

app.MapRegister();

app.Run();
