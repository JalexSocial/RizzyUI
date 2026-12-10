namespace RizzyUI;

/// <summary>
/// The edge of the viewport an <see cref="RzDrawer"/> slides in from.
/// </summary>
public enum DrawerDirection
{
    /// <summary>
    /// From the top edge.
    /// </summary>
    Top,

    /// <summary>
    /// From the right edge.
    /// </summary>
    Right,

    /// <summary>
    /// From the bottom edge, with a handle. The default.
    /// </summary>
    Bottom,

    /// <summary>
    /// From the left edge.
    /// </summary>
    Left
}
