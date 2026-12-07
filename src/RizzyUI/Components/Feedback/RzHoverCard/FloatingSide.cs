namespace RizzyUI;

/// <summary>
/// The side of its trigger that floating content (a hover card) prefers to open on. The content moves
/// to the opposite side when there is not enough room.
/// </summary>
public enum FloatingSide
{
    /// <summary>Above the trigger.</summary>
    Top,

    /// <summary>To the right of the trigger.</summary>
    Right,

    /// <summary>Below the trigger.</summary>
    Bottom,

    /// <summary>To the left of the trigger.</summary>
    Left
}
