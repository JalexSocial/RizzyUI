namespace RizzyUI;

/// <summary>
/// The upload state of an <see cref="RzAttachment"/>.
/// </summary>
public enum AttachmentState
{
    /// <summary>Not uploaded yet; drawn with a dashed border.</summary>
    Idle,

    /// <summary>Uploading; the title shimmers and an image preview is dimmed.</summary>
    Uploading,

    /// <summary>Uploaded and being processed; the title shimmers.</summary>
    Processing,

    /// <summary>The upload failed; drawn in the destructive color.</summary>
    Error,

    /// <summary>Uploaded.</summary>
    Done
}
