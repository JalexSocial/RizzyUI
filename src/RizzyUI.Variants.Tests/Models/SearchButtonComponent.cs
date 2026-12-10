namespace RizzyUI.Variants.Tests;

// A component whose base slot has another name than the button's it extends.
public partial class SearchButtonSlots : ISlots
{
    [Slot("search-button")]
    public string? Base { get; set; }

    public string? Icon { get; set; }
}

public partial class SearchButtonComponent : ButtonComponent, ISlottable<SearchButtonSlots>
{
    public new SearchButtonSlots? Classes { get; set; }
}
