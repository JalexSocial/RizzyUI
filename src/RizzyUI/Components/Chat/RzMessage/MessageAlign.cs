namespace RizzyUI;

/// <summary>
/// Which side of a conversation a <see cref="RzMessage"/> or <see cref="RzBubble"/> sits on.
/// </summary>
public enum MessageAlign
{
    /// <summary>The start side (incoming messages).</summary>
    Start,

    /// <summary>The end side (outgoing messages); the row is mirrored.</summary>
    End
}
