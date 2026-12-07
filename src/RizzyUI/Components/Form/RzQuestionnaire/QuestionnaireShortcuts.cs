namespace RizzyUI;

/// <summary>
/// Which keys pick an answer in an <see cref="RzQuestionnaire"/>.
/// </summary>
public enum QuestionnaireShortcuts
{
    /// <summary>No shortcut keys.</summary>
    None,

    /// <summary>A to Z, in the order of each question's answers.</summary>
    Letters,

    /// <summary>1 to 9, in the order of each question's answers.</summary>
    Numbers
}
