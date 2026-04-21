namespace FoundryMenu.Api.Models;

public class BrandSettings
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Tagline { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ShortStory { get; set; } = string.Empty;
    public string CollectionWindow { get; set; } = string.Empty;
    public string CollectionPolicy { get; set; } = string.Empty;
    public string WhatsappLabel { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Neighbourhood { get; set; } = string.Empty;
    public string PickupLeadTime { get; set; } = string.Empty;
    public string LogoUrl { get; set; } = string.Empty;
    public string PrimaryColor { get; set; } = "#111827";
    public string AccentColor { get; set; } = "#f59e0b";
}
