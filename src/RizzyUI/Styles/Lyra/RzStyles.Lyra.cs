using RizzyUI.Variants;

namespace RizzyUI;

public static partial class RzStyles
{
    // Lyra's components that are not generated from shadcn/ui yet (see tools/shadcn-reference/mapping), with
    // square corners from the theme's radius. RzStyles.Lyra.g.cs calls this after the generated ones.
    static partial void LyraExtras(RzTheme theme)
    {
        theme.Radius = "0";

        theme.DropdownMenuContent = new(extends: theme.DropdownMenuContent, @base: "min-w-32 border-0 ring-1 ring-foreground/10 duration-100");
        theme.DropdownMenuItem = new(extends: theme.DropdownMenuItem, @base: "py-2 text-xs");
        theme.PopoverContent = new(extends: theme.PopoverContent, @base: "border-0 p-2.5 text-xs ring-1 ring-foreground/10");

        theme.RzTable = new(
            extends: theme.RzTable,
            slots: new()
            {
                [s => s.Table] = "text-xs"
            });
    }
}
