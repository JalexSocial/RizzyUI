namespace RizzyUI;

/// <summary>
/// The color treatment of an <see cref="RzBubble"/>.
/// </summary>
public enum BubbleVariant
{
    /// <summary>The primary color.</summary>
    Default,

    /// <summary>The secondary color.</summary>
    Secondary,

    /// <summary>The muted color.</summary>
    Muted,

    /// <summary>A light tint of the primary color.</summary>
    Tinted,

    /// <summary>A bordered bubble on the background color.</summary>
    Outline,

    /// <summary>No bubble: plain text without padding.</summary>
    Ghost,

    /// <summary>A tint of the destructive color, for errors.</summary>
    Destructive
}
