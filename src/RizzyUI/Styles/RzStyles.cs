namespace RizzyUI;

/// <summary>
/// Theme styles: changes to a theme's component descriptors and settings that give every component a different look,
/// such as <see cref="Lyra"/>. Apply one with <see cref="RzTheme.With(System.Action{RzTheme})"/>.
/// </summary>
/// <remarks>
/// Each style lives in its own folder under <c>Styles/</c>. Its Tailwind classes are kept out of the main safelist and
/// shipped in a separate stylesheet per style, so apps only generate the classes for the styles they use.
/// </remarks>
public static partial class RzStyles
{
}
