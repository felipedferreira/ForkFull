using System.Runtime.CompilerServices;
using System.Text.RegularExpressions;
using ForkFull.Web.Features.Accounts.Register.Application;

namespace ForkFull.Unit.Tests.Accounts.Register;

public class RegisterRulesTests
{
    [Theory]
    [InlineData(null, "")]
    [InlineData(" Ana ", "Ana")]
    [InlineData("Mary Jane", "Mary Jane")]
    [InlineData("e\u0301", "\u00E9")]
    [InlineData("\u202EAn\u200Ba\u0007", "Ana")]
    [InlineData("An\U000E0001a", "Ana")]
    [InlineData("\u0645\u06CC\u200C\u0646\u0627", "\u0645\u06CC\u200C\u0646\u0627")]
    [InlineData("\u0915\u094D\u200D\u0937", "\u0915\u094D\u200D\u0937")]
    [InlineData("\u200B", "")]
    [InlineData("\u200C\u200D", "")]
    [InlineData(" \u202E ", "")]
    public void Names_are_trimmed_composed_and_cleared_of_hidden_characters(string? name, string normalized) =>
        Assert.Equal(normalized, RegisterRules.NormalizeName(name));

    [Theory]
    [InlineData("Ana")]
    [InlineData("O'Brien")]
    [InlineData("Mary Jane")]
    [InlineData("\u674E")]
    public void Names_in_any_alphabet_are_accepted(string name) =>
        Assert.Null(RegisterRules.NameProblem(name, "first name"));

    // U+20BB7 is one character for the cook and two in a C# string.
    [Theory]
    [InlineData("a")]
    [InlineData("\U00020BB7")]
    public void Names_can_have_50_characters(string character)
    {
        Assert.Null(RegisterRules.NameProblem(string.Concat(Enumerable.Repeat(character, 50)), "first name"));
        Assert.Equal(
            "Use 50 characters or fewer.",
            RegisterRules.NameProblem(string.Concat(Enumerable.Repeat(character, 51)), "first name"));
    }

    [Theory]
    [InlineData("first name", "Enter your first name.")]
    [InlineData("last name", "Enter your last name.")]
    public void A_missing_name_is_asked_for(string label, string problem) =>
        Assert.Equal(problem, RegisterRules.NameProblem("", label));

    [Theory]
    [InlineData(" Cook@Example.com ", "cook@example.com")]
    [InlineData(null, "")]
    public void Emails_are_trimmed_and_lowercased(string? email, string normalized) =>
        Assert.Equal(normalized, RegisterRules.NormalizeEmail(email));

    [Theory]
    [InlineData("cook@example.com")]
    [InlineData("cook+tag@mail.example.co")]
    public void Emails_in_the_right_form_are_accepted(string email) =>
        Assert.Null(RegisterRules.EmailProblem(email));

    [Theory]
    [InlineData("")]
    [InlineData("cook")]
    [InlineData("cook@example")]
    [InlineData("cook@example.c")]
    [InlineData("cook@@example.com")]
    [InlineData("cook one@example.com")]
    [InlineData("cook\0@example.com")]
    [InlineData("cook@example.com\n")]
    public void Other_emails_are_refused(string email) =>
        Assert.Equal("Enter an email like name@example.com.", RegisterRules.EmailProblem(email));

    [Fact]
    public void Emails_can_have_256_characters()
    {
        const string domain = "@example.com";

        Assert.Null(RegisterRules.EmailProblem(new string('a', 256 - domain.Length) + domain));
        Assert.NotNull(RegisterRules.EmailProblem(new string('a', 257 - domain.Length) + domain));
    }

    // Identity stores a Unicode-normalized copy too. U+0958 becomes two characters there.
    [Fact]
    public void Emails_that_grow_past_256_characters_when_normalized_are_refused()
    {
        const string domain = "@example.com";

        Assert.Null(RegisterRules.EmailProblem(new string('\u0958', 122) + domain));
        Assert.Equal("Use 256 characters or fewer.", RegisterRules.EmailProblem(new string('\u0958', 123) + domain));
    }

    [Theory]
    [InlineData("abc")]
    [InlineData("abcdefghij0123456789")]
    [InlineData("cook.one_2-b")]
    public void Valid_usernames_are_accepted(string username) =>
        Assert.Null(RegisterRules.UsernameProblem(username));

    [Theory]
    [InlineData("", "Choose a username.")]
    [InlineData("ab", "Use at least 3 characters.")]
    [InlineData("abcdefghij01234567890", "Use 20 characters or fewer.")]
    [InlineData("CookOne", "Use lowercase letters, numbers, dots, dashes and underscores only.")]
    [InlineData("cook one", "Use lowercase letters, numbers, dots, dashes and underscores only.")]
    [InlineData("cook\n", "Use lowercase letters, numbers, dots, dashes and underscores only.")]
    [InlineData(".cook", "Start with a letter or number.")]
    [InlineData("cook-", "End with a letter or number.")]
    [InlineData("admin", "That username can't be used. Try another.")]
    [InlineData("settings", "That username can't be used. Try another.")]
    public void Other_usernames_are_refused(string username, string problem) =>
        Assert.Equal(problem, RegisterRules.UsernameProblem(username));

    [Fact]
    public void The_sign_up_screen_reserves_the_same_usernames()
    {
        var screen = File.ReadAllText(Path.Combine(
            RepositoryRoot(), "frontend", "apps", "forkfull-ui", "src", "auth", "reservedHandles.ts"));
        var names = Regex.Matches(screen, @"^\s+'([^']+)',", RegexOptions.Multiline).Select(match => match.Groups[1].Value);

        Assert.Equal(names.Order(), ReservedUsernames.All.Order());
    }

    private static string RepositoryRoot([CallerFilePath] string thisFile = "")
    {
        var folder = new FileInfo(thisFile).Directory;
        while (folder is not null && !Directory.Exists(Path.Combine(folder.FullName, "frontend")))
        {
            folder = folder.Parent;
        }

        return folder?.FullName ?? throw new DirectoryNotFoundException("The repository root was not found.");
    }
}
