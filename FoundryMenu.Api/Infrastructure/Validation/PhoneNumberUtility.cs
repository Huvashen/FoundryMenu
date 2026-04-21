namespace FoundryMenu.Api.Infrastructure.Validation;

public static class PhoneNumberUtility
{
    public static string Normalize(string input)
    {
        var digits = new string(input.Where(char.IsDigit).ToArray());

        if (digits.StartsWith("27"))
        {
            return digits;
        }

        if (digits.StartsWith("0"))
        {
            return $"27{digits[1..]}";
        }

        return digits;
    }

    public static bool IsValid(string input) =>
        Normalize(input) is var normalized && normalized.Length == 11 && normalized.StartsWith("27");
}
