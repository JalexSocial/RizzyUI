using RizzyUI.Variants;

namespace RizzyUI;

public static partial class RzStyles
{
    // Lyra's components that are not generated from shadcn/ui yet (see tools/shadcn-reference/mapping), with
    // square corners from the theme's radius. RzStyles.Lyra.g.cs calls this after the generated ones.
    static partial void LyraExtras(RzTheme theme)
    {
        theme.Radius = "0";

        theme.RzProgress = new(extends: theme.RzProgress, @base: "h-1 rounded-none");


        theme.TabsList = new(extends: theme.TabsList, @base: "h-8");
        theme.TabsTrigger = new(extends: theme.TabsTrigger, @base: "px-1.5 py-0.5 text-xs");


        theme.DialogContent = new(
            extends: theme.DialogContent,
            @base: "gap-4 border-0 bg-popover p-4 text-xs/relaxed text-popover-foreground shadow-none ring-1 ring-foreground/10 duration-100",
            slots: new()
            {
                [s => s.Backdrop] = "bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs",
                [s => s.CloseButton] = "top-2 right-2"
            });
        theme.DialogTitle = new(extends: theme.DialogTitle, @base: "text-sm font-medium");
        theme.DialogDescription = new(extends: theme.DialogDescription, @base: "text-xs/relaxed");

        theme.DropdownMenuContent = new(extends: theme.DropdownMenuContent, @base: "min-w-32 border-0 ring-1 ring-foreground/10 duration-100");
        theme.DropdownMenuItem = new(extends: theme.DropdownMenuItem, @base: "py-2 text-xs");
        theme.PopoverContent = new(extends: theme.PopoverContent, @base: "border-0 p-2.5 text-xs ring-1 ring-foreground/10");

        theme.AccordionItem = new(
            extends: theme.AccordionItem,
            slots: new()
            {
                [s => s.Button] = "py-2.5 text-xs focus-visible:ring-1",
                [s => s.ContentContainerWrapper] = "pb-2.5",
                [s => s.ContentContainer] = "text-xs"
            });

        theme.RzTable = new(
            extends: theme.RzTable,
            slots: new()
            {
                [s => s.Table] = "text-xs"
            });
    }
}
