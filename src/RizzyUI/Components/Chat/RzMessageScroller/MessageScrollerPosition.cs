namespace RizzyUI;

/// <summary>
/// Where an <see cref="RzMessageScroller"/> opens.
/// </summary>
public enum MessageScrollerPosition
{
    /// <summary>At the end of the transcript (the newest message).</summary>
    End,

    /// <summary>At the start of the transcript.</summary>
    Start,

    /// <summary>With the last anchor item lined up under the top edge, or at the end when everything after it fits.</summary>
    LastAnchor
}
