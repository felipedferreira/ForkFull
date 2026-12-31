namespace ForkFull.Web.Features.Accounts.Register.Application;

// Usernames nobody can take: they match an app address or look official.
// The sign-up screen refuses the same names, in reservedHandles.ts. Change both together.
internal static class ReservedUsernames
{
    public static readonly IReadOnlySet<string> All = new HashSet<string>(StringComparer.Ordinal)
    {
        // Addresses in use or designed
        "sign-in",
        "sign-up",
        "welcome",
        "verify-email",
        "reset-password",
        "photos",
        "assets",
        "favicon.svg",
        "index.html",
        "robots.txt",
        // Addresses the app is likely to need
        "about",
        "account",
        "api",
        "categories",
        "contact",
        "cooks",
        "explore",
        "feed",
        "help",
        "home",
        "log-in",
        "log-out",
        "login",
        "logout",
        "notifications",
        "privacy",
        "profile",
        "recipes",
        "register",
        "search",
        "settings",
        "signin",
        "signup",
        "support",
        "terms",
        // Names that look official
        "admin",
        "administrator",
        "forkfull",
        "moderator",
        "official",
        "root",
        "security",
        "staff",
        "system",
        "team",
    };
}
