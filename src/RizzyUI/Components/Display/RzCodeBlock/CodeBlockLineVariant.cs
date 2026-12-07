namespace RizzyUI;

/// <summary>
/// How a <see cref="CodeBlockLine"/> is marked.
/// </summary>
public enum CodeBlockLineVariant
{
    /// <summary>An ordinary line.</summary>
    Default,

    /// <summary>An added line, marked with a plus sign.</summary>
    Added,

    /// <summary>A removed line, marked with a minus sign in the destructive color.</summary>
    Removed,

    /// <summary>A highlighted line.</summary>
    Highlighted
}
