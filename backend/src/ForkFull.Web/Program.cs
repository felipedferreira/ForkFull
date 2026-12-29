using ForkFull.Accounts;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddAccountsModule(builder.Configuration);

var app = builder.Build();

app.Run();
