using RizzyUI.Variants;

namespace RizzyUI;

public static partial class RzStyles
{
    // Lyra's settings beyond its generated component styles: square corners from the theme's radius, for the
    // components not generated from shadcn/ui yet. RzStyles.Lyra.g.cs calls this after the generated ones.
    static partial void LyraExtras(RzTheme theme)
    {
        theme.Radius = "0";
    }
}
