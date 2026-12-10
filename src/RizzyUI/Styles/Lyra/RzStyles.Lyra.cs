using RizzyUI.Variants;

namespace RizzyUI;

public static partial class RzStyles
{
    // Lyra's components that are not generated from shadcn/ui yet (see tools/shadcn-reference/mapping), with
    // square corners from the theme's radius. RzStyles.Lyra.g.cs calls this after the generated ones.
    static partial void LyraExtras(RzTheme theme)
    {
        theme.Radius = "0";


        theme.RzTable = new(
            extends: theme.RzTable,
            slots: new()
            {
                [s => s.Table] = "text-xs"
            });
    }
}
