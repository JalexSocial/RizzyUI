namespace RizzyUI;

/// <summary>
/// The status of a <see cref="TraceLine"/>.
/// </summary>
public enum TraceStatus
{
    /// <summary>A finished step, drawn in the muted color.</summary>
    Done,

    /// <summary>A step in progress; its title shimmers.</summary>
    Running,

    /// <summary>A failed step, drawn in the destructive color.</summary>
    Error,

    /// <summary>A step that has not started; drawn faded.</summary>
    Pending
}
