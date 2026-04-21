using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;

namespace FoundryMenu.Api.Services;

public class AdminSessionService
{
    private readonly byte[] _secretKey;
    private readonly TimeSpan _sessionLifetime;
    private readonly ConcurrentDictionary<string, DateTimeOffset> _revokedTokens = new();

    public AdminSessionService(string signingKey, TimeSpan? sessionLifetime = null)
    {
        if (string.IsNullOrWhiteSpace(signingKey) || signingKey.Length < 32)
        {
            throw new ArgumentException("Admin auth signing key must be at least 32 characters long.", nameof(signingKey));
        }

        _secretKey = Encoding.UTF8.GetBytes(signingKey);
        _sessionLifetime = sessionLifetime ?? TimeSpan.FromHours(12);
    }

    public string CreateSession(int adminUserId)
    {
        var expiresAt = DateTimeOffset.UtcNow.Add(_sessionLifetime).ToUnixTimeSeconds();
        var nonce = Guid.NewGuid().ToString("N");
        var payload = $"{adminUserId}:{expiresAt}:{nonce}";
        var signature = ComputeSignature(payload);

        return $"{Base64UrlEncode(payload)}.{signature}";
    }

    public bool IsValid(string token)
    {
        CleanupRevocations();

        if (_revokedTokens.ContainsKey(token))
        {
            return false;
        }

        var parts = token.Split('.', 2);
        if (parts.Length != 2)
        {
            return false;
        }

        string payload;

        try
        {
            payload = Base64UrlDecode(parts[0]);
        }
        catch
        {
            return false;
        }

        var expectedSignature = ComputeSignature(payload);

        if (!CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(expectedSignature),
                Encoding.UTF8.GetBytes(parts[1])))
        {
            return false;
        }

        var payloadParts = payload.Split(':', 3);
        if (payloadParts.Length != 3 || !long.TryParse(payloadParts[1], out var expiresAt))
        {
            return false;
        }

        return DateTimeOffset.UtcNow <= DateTimeOffset.FromUnixTimeSeconds(expiresAt);
    }

    public void RemoveSession(string token)
    {
        _revokedTokens[token] = DateTimeOffset.UtcNow.Add(_sessionLifetime);
    }

    private string ComputeSignature(string payload)
    {
        using var hmac = new HMACSHA256(_secretKey);
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
        return Base64UrlEncode(hash);
    }

    private static string Base64UrlEncode(string value) =>
        Base64UrlEncode(Encoding.UTF8.GetBytes(value));

    private static string Base64UrlEncode(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static string Base64UrlDecode(string value)
    {
        var padded = value.Replace('-', '+').Replace('_', '/');
        padded = padded.PadRight(padded.Length + ((4 - padded.Length % 4) % 4), '=');
        var bytes = Convert.FromBase64String(padded);
        return Encoding.UTF8.GetString(bytes);
    }

    private void CleanupRevocations()
    {
        var now = DateTimeOffset.UtcNow;

        foreach (var entry in _revokedTokens)
        {
            if (entry.Value <= now)
            {
                _revokedTokens.TryRemove(entry.Key, out _);
            }
        }
    }
}
