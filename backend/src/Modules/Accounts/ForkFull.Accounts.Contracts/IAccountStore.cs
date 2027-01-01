namespace ForkFull.Accounts.Contracts;

// How the rest of the app reaches accounts. Identity and the database stay inside ForkFull.Accounts.
public interface IAccountStore
{
    // What is wrong with the password, one message per broken rule. Empty when it is acceptable.
    Task<IReadOnlyList<string>> CheckPasswordAsync(string password);

    // Check the input first: this throws on anything invalid other than a taken email or username.
    // Name the arguments when calling: five strings in a row are easy to swap.
    Task<CreateAccountResult> CreateAsync(
        string firstName, string lastName, string email, string username, string password);
}
