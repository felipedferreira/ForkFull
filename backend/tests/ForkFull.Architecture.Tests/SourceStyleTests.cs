using System.Runtime.CompilerServices;
using System.Text.RegularExpressions;

namespace ForkFull.Architecture.Tests;

// Reads the source files as text. The compiler accepts both ways of writing an empty string, so only this test enforces the style.
public class SourceStyleTests
{
    private static readonly Regex StringEmpty = new(@"\b[Ss]tring\.Empty\b");

    // Write an empty string as "", not string.Empty.
    [Fact]
    public void Empty_strings_are_written_as_empty_literals()
    {
        var offenders = Directory.EnumerateFiles(SourceFolder(), "*.cs", SearchOption.AllDirectories)
            .Where(file => !Regex.IsMatch(file, @"[\\/](bin|obj)[\\/]"))
            .SelectMany(file => File.ReadLines(file)
                .Select((line, index) => (line, index))
                .Where(item => StringEmpty.IsMatch(item.line))
                .Select(item => $"{Path.GetRelativePath(SourceFolder(), file)}:{item.index + 1}"))
            .ToList();

        Assert.Empty(offenders);
    }

    // This file is in backend/tests/ForkFull.Architecture.Tests, so the sources are two folders up, in src.
    private static string SourceFolder([CallerFilePath] string testFile = "") =>
        Path.GetFullPath(Path.Combine(Path.GetDirectoryName(testFile)!, "..", "..", "src"));
}
