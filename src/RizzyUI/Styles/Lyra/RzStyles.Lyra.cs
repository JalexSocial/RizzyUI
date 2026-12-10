using RizzyUI.Variants;

namespace RizzyUI;

public static partial class RzStyles
{
    // Lyra's components that are not generated from shadcn/ui yet (see tools/shadcn-reference/mapping), with
    // square corners from the theme's radius. RzStyles.Lyra.g.cs calls this after the generated ones.
    static partial void LyraExtras(RzTheme theme)
    {

        theme.Radius = "0";

        const string input = "h-8 px-2.5 text-xs md:text-xs shadow-none transition-colors file:h-6 file:text-xs focus-visible:ring-1 aria-invalid:ring-1 disabled:bg-input/50 dark:disabled:bg-input/80";
        theme.RzInput = new(extends: theme.RzInput, @base: input);


        theme.RzInputTextArea = new(
            extends: theme.RzInputTextArea,
            @base: "px-2.5 py-2 text-xs md:text-xs shadow-none transition-colors focus-visible:ring-1 aria-invalid:ring-1 disabled:bg-input/50 dark:disabled:bg-input/80");
        theme.RzNativeSelect = new(
            extends: theme.RzNativeSelect,
            slots: new()
            {
                [s => s.Select] = "h-8 py-1 pr-8 pl-2.5 text-xs shadow-none transition-colors focus-visible:ring-1 aria-invalid:ring-1",
                [s => s.Icon] = "right-2.5"
            });
        theme.RzSwitch = new(
            extends: theme.RzSwitch,
            slots: new()
            {
                [s => s.Track] = "shadow-none focus-visible:ring-1",
                [s => s.Thumb] = "shadow-none"
            });

        theme.RzBadge = new(extends: theme.RzBadge, @base: "h-5 rounded-none px-2");
        theme.RzProgress = new(extends: theme.RzProgress, @base: "h-1 rounded-none");

        theme.RzCard = new(extends: theme.RzCard, @base: "gap-4 border-0 py-4 text-xs/relaxed shadow-none ring-1 ring-foreground/10");
        theme.CardHeader = new(extends: theme.CardHeader, @base: "gap-1 px-4 [.border-b]:pb-4");
        theme.CardTitle = new(extends: theme.CardTitle, @base: "text-sm font-medium");
        theme.CardDescription = new(extends: theme.CardDescription, @base: "text-xs/relaxed");
        theme.CardContent = new(extends: theme.CardContent, @base: "px-4");
        theme.CardFooter = new(extends: theme.CardFooter, @base: "px-4 [.border-t]:pt-4");

        theme.TabsList = new(extends: theme.TabsList, @base: "h-8");
        theme.TabsTrigger = new(extends: theme.TabsTrigger, @base: "px-1.5 py-0.5 text-xs");

        theme.RzAlert = new(
            extends: theme.RzAlert,
            @base: "text-xs",
            slots: new()
            {
                [s => s.InnerContainer] = "gap-x-2 px-2.5 py-2"
            });
        theme.AlertDescription = new(extends: theme.AlertDescription, @base: "text-xs/relaxed");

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
