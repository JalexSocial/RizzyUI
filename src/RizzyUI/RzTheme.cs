
#pragma warning disable CS8618 // Non-nullable field must contain a non-null value when exiting constructor. Consider adding the 'required' modifier or declaring as nullable.

using System.Reflection;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
///     Represents the comprehensive theme data for the RizzyUI application.
///     It holds semantic colors (light/dark variants), status colors, border settings,
///     and references to style definitions for all individual RizzyUI components.
///     This class allows for theme customization and provides styling context to components.
/// </summary>
public partial class RzTheme
{
    /// <summary>
    ///     Initializes a new instance of the <see cref="RzTheme" /> class, setting the name, code,
    ///     and instantiating all default component style definitions.
    /// </summary>
    /// <param name="name">The full, human-readable name of the theme.</param>
    /// <param name="themeCode">The short, lowercase code name for the theme.</param>
    public RzTheme(string name, string themeCode)
    {
        Name = name;
        ThemeCode = themeCode;

        // Instantiate default styles for all components

        // RzAccordion Family
        RzAccordion = RizzyUI.RzAccordion.DefaultDescriptor;
        AccordionItem = RizzyUI.AccordionItem.DefaultDescriptor;

        // RzAlert Family
        RzAlert = RizzyUI.RzAlert.DefaultDescriptor;
        AlertTitle = RizzyUI.AlertTitle.DefaultDescriptor;
        AlertDescription = RizzyUI.AlertDescription.DefaultDescriptor;
        AlertAction = RizzyUI.AlertAction.DefaultDescriptor;
        RzToastProvider = RizzyUI.RzToastProviderStyles.DefaultDescriptor;

        // RzArticle Family
        RzArticle = RizzyUI.RzArticle.DefaultDescriptor;

        // RzAspectRatio Family
        RzAspectRatio = RizzyUI.RzAspectRatio.DefaultDescriptor;

        // RzAvatar Family
        RzAvatar = RizzyUI.RzAvatar.DefaultDescriptor;
        AvatarBadge = RizzyUI.AvatarBadge.DefaultDescriptor;
        AvatarGroup = RizzyUI.AvatarGroup.DefaultDescriptor;
        AvatarGroupCount = RizzyUI.AvatarGroupCount.DefaultDescriptor;

        // RzBadge Family
        RzBadge = RizzyUI.RzBadge.DefaultDescriptor;

        // RzChart Family
        RzChart = RizzyUI.RzChart.DefaultDescriptor;

        // RzMarquee Family
        RzMarquee = RizzyUI.RzMarquee.DefaultDescriptor;
        // RzConfetti
        RzConfetti = RizzyUI.RzConfetti.DefaultDescriptor;

        // RzBreadcrumb Family
        RzBreadcrumb = RizzyUI.RzBreadcrumb.DefaultDescriptor;
        BreadcrumbList = RizzyUI.BreadcrumbList.DefaultDescriptor;
        BreadcrumbItem = RizzyUI.BreadcrumbItem.DefaultDescriptor;
        BreadcrumbLink = RizzyUI.BreadcrumbLink.DefaultDescriptor;
        BreadcrumbPage = RizzyUI.BreadcrumbPage.DefaultDescriptor;
        BreadcrumbSeparator = RizzyUI.BreadcrumbSeparator.DefaultDescriptor;
        BreadcrumbEllipsis = RizzyUI.BreadcrumbEllipsis.DefaultDescriptor;

        // RzPagination Family
        RzPagination = RizzyUI.RzPagination.DefaultDescriptor;
        PaginationList = RizzyUI.PaginationList.DefaultDescriptor;
        PaginationItem = RizzyUI.PaginationItem.DefaultDescriptor;
        PaginationLink = RizzyUI.PaginationLink.DefaultDescriptor;
        PaginationPrevious = RizzyUI.PaginationPrevious.DefaultDescriptor;
        PaginationNext = RizzyUI.PaginationNext.DefaultDescriptor;
        PaginationEllipsis = RizzyUI.PaginationEllipsis.DefaultDescriptor;

        // RzBrowser Family
        RzBrowser = RizzyUI.RzBrowser.DefaultDescriptor;

        // RzButton Family
        RzButton = RizzyUI.RzButton.DefaultDescriptor;

        // RzClipboard Family
        RzClipboard = RizzyUI.RzClipboard.DefaultDescriptor;
        ClipboardTrigger = RizzyUI.ClipboardTrigger.DefaultDescriptor;
        ClipboardFeedback = RizzyUI.ClipboardFeedback.DefaultDescriptor;

        // RzBackToTop
        RzBackToTop = RizzyUI.RzBackToTop.DefaultDescriptor;

        // RzButtonGroup Family
        RzButtonGroup = RizzyUI.RzButtonGroup.DefaultDescriptor;
        ButtonGroupSeparator = RizzyUI.ButtonGroupSeparator.DefaultDescriptor;
        ButtonGroupText = RizzyUI.ButtonGroupText.DefaultDescriptor;

        // RzCalendar Family
        RzCalendar = RizzyUI.RzCalendar.DefaultDescriptor;
        RzCalendarProvider = RizzyUI.RzCalendarProvider.DefaultDescriptor;

        // RzCard Family
        RzCard = RizzyUI.RzCard.DefaultDescriptor;
        CardContent = RizzyUI.CardContent.DefaultDescriptor;
        CardAction = RizzyUI.CardAction.DefaultDescriptor;
        CardFooter = RizzyUI.CardFooter.DefaultDescriptor;
        CardHeader = RizzyUI.CardHeader.DefaultDescriptor;
        CardDescription = RizzyUI.CardDescription.DefaultDescriptor;
        CardTitle = RizzyUI.CardTitle.DefaultDescriptor;

        // RzCarousel Family
        RzCarousel = RizzyUI.RzCarousel.DefaultDescriptor;
        CarouselNext = RizzyUI.CarouselNext.DefaultDescriptor;
        CarouselPrevious = RizzyUI.CarouselPrevious.DefaultDescriptor;
        CarouselContent = RizzyUI.CarouselContent.DefaultDescriptor;
        CarouselItem = RizzyUI.CarouselItem.DefaultDescriptor;

        // RzCheckbox Family
        RzCheckbox = RizzyUI.RzInputCheckbox.DefaultDescriptor;

        // RzCheckboxGroup Family
        RzCheckboxGroup = RizzyUI.RzCheckboxGroupStyles.DefaultDescriptor;
        RzCheckboxGroupItem = RizzyUI.RzCheckboxGroupItemStyles.DefaultDescriptor;
        CheckboxGroupItemIndicator = RizzyUI.CheckboxGroupItemIndicatorStyles.DefaultDescriptor;

        // RzCodeViewer Family
        RzCodeViewer = RizzyUI.RzCodeViewer.DefaultDescriptor;

        // RzCollapsible Family
        RzCollapsible = RizzyUI.RzCollapsible.DefaultDescriptor;
        CollapsibleTrigger = RizzyUI.CollapsibleTrigger.DefaultDescriptor;
        CollapsibleContent = RizzyUI.CollapsibleContent.DefaultDescriptor;

        // RzCombobox Family
        RzCombobox = RizzyUI.RzComboboxStyles.DefaultDescriptor;

        // RzCommand Family
        RzCommand = RizzyUI.RzCommand.DefaultDescriptor;
        RzCommandDialog = RizzyUI.RzCommandDialog.DefaultDescriptor;
        CommandInput = RizzyUI.CommandInput.DefaultDescriptor;
        CommandList = RizzyUI.CommandList.DefaultDescriptor;
        CommandEmpty = RizzyUI.CommandEmpty.DefaultDescriptor;
        CommandGroup = RizzyUI.CommandGroup.DefaultDescriptor;
        CommandItem = RizzyUI.CommandItem.DefaultDescriptor;
        CommandSeparator = RizzyUI.CommandSeparator.DefaultDescriptor;
        CommandShortcut = RizzyUI.CommandShortcut.DefaultDescriptor;
        CommandItemTemplate = RizzyUI.CommandItemTemplate.DefaultDescriptor;

        // RzDarkModeToggle Family
        RzDarkModeToggle = RizzyUI.RzDarkModeToggle.DefaultDescriptor;
        RzGetForm = RizzyUI.RzGetForm.DefaultDescriptor;
        RzFocusFirstInvalid = RizzyUI.RzFocusFirstInvalid.DefaultDescriptor;

        // RzDateEdit Family
        RzDateEdit = RizzyUI.RzDateEdit.DefaultDescriptor;

        // RzInputColor Family
        RzColorPickerProvider = RizzyUI.RzColorPickerProvider.DefaultDescriptor;
        RzColorPickerTrigger = RizzyUI.RzColorPickerTrigger.DefaultDescriptor;
        RzInputColor = RizzyUI.RzInputColor.DefaultDescriptor;
        RzColorSwatch = RizzyUI.RzColorSwatch.DefaultDescriptor;

        // RzDialog Family
        RzDialog = RizzyUI.RzDialog.DefaultDescriptor;
        DialogContent = RizzyUI.DialogContent.DefaultDescriptor;
        DialogHeader = RizzyUI.DialogHeader.DefaultDescriptor;
        DialogFooter = RizzyUI.DialogFooter.DefaultDescriptor;
        DialogTitle = RizzyUI.DialogTitle.DefaultDescriptor;
        DialogTrigger = RizzyUI.DialogTrigger.DefaultDescriptor;
        DialogClose = RizzyUI.DialogClose.DefaultDescriptor;
        DialogDescription = RizzyUI.DialogDescription.DefaultDescriptor;

        // RzAlertDialog Family
        RzAlertDialog = RizzyUI.RzAlertDialog.DefaultDescriptor;
        AlertDialogContent = RizzyUI.AlertDialogContent.DefaultDescriptor;
        AlertDialogHeader = RizzyUI.AlertDialogHeader.DefaultDescriptor;
        AlertDialogMedia = RizzyUI.AlertDialogMedia.DefaultDescriptor;
        AlertDialogFooter = RizzyUI.AlertDialogFooter.DefaultDescriptor;
        AlertDialogTitle = RizzyUI.AlertDialogTitle.DefaultDescriptor;
        AlertDialogDescription = RizzyUI.AlertDialogDescription.DefaultDescriptor;
        AlertDialogTrigger = RizzyUI.AlertDialogTrigger.DefaultDescriptor;
        AlertDialogAction = RizzyUI.AlertDialogAction.DefaultDescriptor;
        AlertDialogCancel = RizzyUI.AlertDialogCancel.DefaultDescriptor;

        // RzDropdownMenu Family
        RzDropdownMenu = RizzyUI.RzDropdownMenu.DefaultDescriptor;
        DropdownMenuContent = RizzyUI.DropdownMenuContent.DefaultDescriptor;
        DropdownMenuGroup = RizzyUI.DropdownMenuGroup.DefaultDescriptor;
        DropdownMenuItem = RizzyUI.DropdownMenuItem.DefaultDescriptor;
        DropdownMenuCheckboxItem = RizzyUI.DropdownMenuCheckboxItem.DefaultDescriptor;
        DropdownMenuRadioGroup = RizzyUI.DropdownMenuRadioGroup.DefaultDescriptor;
        DropdownMenuRadioItem = RizzyUI.DropdownMenuRadioItem.DefaultDescriptor;
        DropdownMenuLabel = RizzyUI.DropdownMenuLabel.DefaultDescriptor;
        DropdownMenuSeparator = RizzyUI.DropdownMenuSeparator.DefaultDescriptor;
        DropdownMenuShortcut = RizzyUI.DropdownMenuShortcut.DefaultDescriptor;
        DropdownMenuSub = RizzyUI.DropdownMenuSub.DefaultDescriptor;
        DropdownMenuSubContent = RizzyUI.DropdownMenuSubContent.DefaultDescriptor;
        DropdownMenuSubTrigger = RizzyUI.DropdownMenuSubTrigger.DefaultDescriptor;
        DropdownMenuTrigger = RizzyUI.DropdownMenuTrigger.DefaultDescriptor;


        // RzMenubar Family
        RzMenubar = RizzyUI.RzMenubar.DefaultDescriptor;
        MenubarMenu = RizzyUI.MenubarMenu.DefaultDescriptor;
        MenubarTrigger = RizzyUI.MenubarTrigger.DefaultDescriptor;
        MenubarContent = RizzyUI.MenubarContent.DefaultDescriptor;
        MenubarGroup = RizzyUI.MenubarGroup.DefaultDescriptor;
        MenubarLabel = RizzyUI.MenubarLabel.DefaultDescriptor;
        MenubarItem = RizzyUI.MenubarItem.DefaultDescriptor;
        MenubarCheckboxItem = RizzyUI.MenubarCheckboxItem.DefaultDescriptor;
        MenubarRadioGroup = RizzyUI.MenubarRadioGroup.DefaultDescriptor;
        MenubarRadioItem = RizzyUI.MenubarRadioItem.DefaultDescriptor;
        MenubarSeparator = RizzyUI.MenubarSeparator.DefaultDescriptor;
        MenubarShortcut = RizzyUI.MenubarShortcut.DefaultDescriptor;
        MenubarSub = RizzyUI.MenubarSub.DefaultDescriptor;
        MenubarSubTrigger = RizzyUI.MenubarSubTrigger.DefaultDescriptor;
        MenubarSubContent = RizzyUI.MenubarSubContent.DefaultDescriptor;

        // RzEmbeddedPreview Family
        RzEmbeddedPreview = RizzyUI.RzEmbeddedPreview.DefaultDescriptor;

        // RzEventViewer Family
        RzEventViewer = RizzyUI.RzEventViewer.DefaultDescriptor;

        // RzEmpty Family
        RzEmpty = RizzyUI.RzEmpty.DefaultDescriptor;
        EmptyHeader = RizzyUI.EmptyHeader.DefaultDescriptor;
        EmptyMedia = RizzyUI.EmptyMedia.DefaultDescriptor;
        EmptyTitle = RizzyUI.EmptyTitle.DefaultDescriptor;
        EmptyDescription = RizzyUI.EmptyDescription.DefaultDescriptor;
        EmptyContent = RizzyUI.EmptyContent.DefaultDescriptor;

        // RzField Family
        RzFieldSet = RizzyUI.RzFieldSet.DefaultDescriptor;
        FieldLegend = RizzyUI.FieldLegend.DefaultDescriptor;
        FieldGroup = RizzyUI.RzFieldGroup.DefaultDescriptor;
        Field = RizzyUI.FieldStyles.DefaultDescriptor;
        FieldContent = RizzyUI.FieldContent.DefaultDescriptor;
        FieldLabel = RizzyUI.FieldLabelStyles.DefaultDescriptor;
        FieldTitle = RizzyUI.FieldTitle.DefaultDescriptor;
        FieldDescription = RizzyUI.FieldDescription.DefaultDescriptor;
        FieldSeparator = RizzyUI.FieldSeparator.DefaultDescriptor;
        FieldError = RizzyUI.FieldError.DefaultDescriptor;
        Label = RizzyUI.Label.DefaultDescriptor;

        // RzFormSection Family
        RzFormSection = RizzyUI.RzFormSection.DefaultDescriptor;

        // RzIndicator Family
        RzIndicator = RizzyUI.RzIndicator.DefaultDescriptor;

        // RzNumberTicker
        RzNumberTicker = RizzyUI.RzNumberTicker.DefaultDescriptor;

        // RzInput Family
        RzInput = RizzyUI.FormInputStyles.DefaultDescriptor;
        RzInputTextArea = RizzyUI.RzInputTextArea.DefaultDescriptor;
        RzFileInput = RizzyUI.RzFileInput.DefaultDescriptor;
        RzInputOTP = RizzyUI.RzInputOTP.DefaultDescriptor;
        InputOTPGroup = RizzyUI.InputOTPGroup.DefaultDescriptor;
        InputOTPSlot = RizzyUI.InputOTPSlot.DefaultDescriptor;
        InputOTPSeparator = RizzyUI.InputOTPSeparator.DefaultDescriptor;

        // RzInputGroup Family
        RzInputGroup = RizzyUI.RzInputGroup.DefaultDescriptor;
        InputGroupAddon = RizzyUI.InputGroupAddonStyles.DefaultDescriptor;
        InputGroupButton = RizzyUI.InputGroupButtonStyles.DefaultDescriptor;
        InputGroupText = RizzyUI.InputGroupText.DefaultDescriptor;
        InputGroupInput = RizzyUI.InputGroupInput.DefaultDescriptor;
        InputGroupTextarea = RizzyUI.InputGroupTextarea.DefaultDescriptor;

        // RzItem Family
        RzItemGroup = RizzyUI.RzItemGroup.DefaultDescriptor;
        RzItemSeparator = RizzyUI.RzItemSeparator.DefaultDescriptor;
        RzItem = RizzyUI.RzItem.DefaultDescriptor;
        ItemMedia = RizzyUI.ItemMedia.DefaultDescriptor;
        ItemContent = RizzyUI.ItemContent.DefaultDescriptor;
        ItemTitle = RizzyUI.ItemTitle.DefaultDescriptor;
        ItemDescription = RizzyUI.ItemDescription.DefaultDescriptor;
        ItemActions = RizzyUI.ItemActions.DefaultDescriptor;
        ItemHeader = RizzyUI.ItemHeader.DefaultDescriptor;
        ItemFooter = RizzyUI.ItemFooter.DefaultDescriptor;

        // RzLink Family
        RzLink = RizzyUI.RzLink.DefaultDescriptor;

        // RzMarkdown Family
        RzMarkdown = RizzyUI.RzMarkdown.DefaultDescriptor;

        // RzNativeSelect Family
        RzNativeSelect = RizzyUI.RzNativeSelectStyles.DefaultDescriptor;

        // RzSelect Family
        RzSelect = RizzyUI.RzSelect.DefaultDescriptor;
        SelectTrigger = RizzyUI.SelectTrigger.DefaultDescriptor;
        SelectValue = RizzyUI.SelectValue.DefaultDescriptor;
        SelectContent = RizzyUI.SelectContent.DefaultDescriptor;
        SelectGroup = RizzyUI.SelectGroup.DefaultDescriptor;
        SelectLabel = RizzyUI.SelectLabel.DefaultDescriptor;
        SelectItem = RizzyUI.SelectItem.DefaultDescriptor;
        SelectSeparator = RizzyUI.SelectSeparator.DefaultDescriptor;

        // RzDrawer Family
        RzDrawer = RizzyUI.RzDrawer.DefaultDescriptor;
        DrawerTrigger = RizzyUI.DrawerTrigger.DefaultDescriptor;
        DrawerContent = RizzyUI.DrawerContent.DefaultDescriptor;
        DrawerHeader = RizzyUI.DrawerHeader.DefaultDescriptor;
        DrawerFooter = RizzyUI.DrawerFooter.DefaultDescriptor;
        DrawerTitle = RizzyUI.DrawerTitle.DefaultDescriptor;
        DrawerDescription = RizzyUI.DrawerDescription.DefaultDescriptor;
        DrawerClose = RizzyUI.DrawerClose.DefaultDescriptor;

        // RzNavigationMenu Family
        RzNavigationMenu = RizzyUI.RzNavigationMenu.DefaultDescriptor;
        NavigationMenuContent = RizzyUI.NavigationMenuContent.DefaultDescriptor;
        NavigationMenuItem = RizzyUI.NavigationMenuItem.DefaultDescriptor;
        NavigationMenuLink = RizzyUI.NavigationMenuLink.DefaultDescriptor;
        NavigationMenuList = RizzyUI.NavigationMenuList.DefaultDescriptor;
        NavigationMenuTrigger = RizzyUI.NavigationMenuTrigger.DefaultDescriptor;
        RzScrollArea = RizzyUI.RzScrollArea.DefaultDescriptor;
        ScrollBar = RizzyUI.ScrollBar.DefaultDescriptor;

        // RzPopover Family
        RzPopover = RizzyUI.RzPopover.DefaultDescriptor;
        PopoverTrigger = RizzyUI.PopoverTrigger.DefaultDescriptor;
        PopoverContent = RizzyUI.PopoverContent.DefaultDescriptor;
        PopoverHeader = RizzyUI.PopoverHeader.DefaultDescriptor;
        PopoverTitle = RizzyUI.PopoverTitle.DefaultDescriptor;
        PopoverDescription = RizzyUI.PopoverDescription.DefaultDescriptor;

        // RzTooltip Family
        RzTooltip = RizzyUI.RzTooltip.DefaultDescriptor;
        TooltipTrigger = RizzyUI.TooltipTrigger.DefaultDescriptor;
        TooltipContent = RizzyUI.TooltipContent.DefaultDescriptor;
        TooltipProvider = RizzyUI.TooltipProvider.DefaultDescriptor;

        // RzProgress Family
        RzProgress = RizzyUI.RzProgress.DefaultDescriptor;
        ProgressIndicator = RizzyUI.ProgressIndicator.DefaultDescriptor;
        ProgressLabel = RizzyUI.ProgressLabel.DefaultDescriptor;

        // RzQuickReference Family
        RzQuickReference = RizzyUI.RzQuickReference.DefaultDescriptor;
        RzQuickReferenceContainer = RizzyUI.RzQuickReferenceContainer.DefaultDescriptor;

        // RzRadioGroup Family
        RzRadioGroup = RizzyUI.RzRadioGroupStyles.DefaultDescriptor;
        RadioGroupItem = RizzyUI.RadioGroupItemStyles.DefaultDescriptor;
        RadioGroupItemIndicator = RizzyUI.RadioGroupItemIndicator.DefaultDescriptor;

        // RzSearchButton Family
        RzSearchButton = RizzyUI.RzSearchButton.DefaultDescriptor;

        // RzSeparator Family
        RzSeparator = RizzyUI.RzSeparator.DefaultDescriptor;

        // RzTypingAnimation Family
        RzTypingAnimation = RizzyUI.RzTypingAnimation.DefaultDescriptor;

        // RzSheet Family
        RzSheet = RizzyUI.RzSheet.DefaultDescriptor;
        SheetContent = RizzyUI.SheetContent.DefaultDescriptor;
        SheetHeader = RizzyUI.SheetHeader.DefaultDescriptor;
        SheetFooter = RizzyUI.SheetFooter.DefaultDescriptor;
        SheetTitle = RizzyUI.SheetTitle.DefaultDescriptor;
        SheetDescription = RizzyUI.SheetDescription.DefaultDescriptor;
        SheetTrigger = RizzyUI.SheetTrigger.DefaultDescriptor;
        SheetClose = RizzyUI.SheetClose.DefaultDescriptor;

        // RzSidebar Family
        RzSidebarProvider = RizzyUI.RzSidebarProvider.DefaultDescriptor;
        Sidebar = RizzyUI.Sidebar.DefaultDescriptor;
        SidebarContent = RizzyUI.SidebarContent.DefaultDescriptor;
        SidebarFooter = RizzyUI.SidebarFooter.DefaultDescriptor;
        SidebarGroup = RizzyUI.SidebarGroup.DefaultDescriptor;
        SidebarGroupContent = RizzyUI.SidebarGroupContent.DefaultDescriptor;
        SidebarGroupLabel = RizzyUI.SidebarGroupLabel.DefaultDescriptor;
        SidebarHeader = RizzyUI.SidebarHeader.DefaultDescriptor;
        SidebarInset = RizzyUI.SidebarInset.DefaultDescriptor;
        SidebarMenu = RizzyUI.SidebarMenu.DefaultDescriptor;
        SidebarMenuAction = RizzyUI.SidebarMenuAction.DefaultDescriptor;
        SidebarMenuBadge = RizzyUI.SidebarMenuBadge.DefaultDescriptor;
        SidebarMenuButton = RizzyUI.SidebarMenuButton.DefaultDescriptor;
        SidebarMenuItem = RizzyUI.SidebarMenuItem.DefaultDescriptor;
        SidebarMenuSub = RizzyUI.SidebarMenuSub.DefaultDescriptor;
        SidebarRail = RizzyUI.SidebarRail.DefaultDescriptor;
        SidebarInputAdditions = RizzyUI.SidebarInput.AdditionsDefaultDescriptor;
        SidebarSeparator = RizzyUI.SidebarSeparator.DefaultDescriptor;
        SidebarTrigger = RizzyUI.SidebarTrigger.DefaultDescriptor;
        SidebarGroupAction = RizzyUI.SidebarGroupAction.DefaultDescriptor;
        SidebarMenuSkeleton = RizzyUI.SidebarMenuSkeleton.DefaultDescriptor;
        SidebarMenuSubItem = RizzyUI.SidebarMenuSubItem.DefaultDescriptor;
        SidebarMenuSubButton = RizzyUI.SidebarMenuSubButton.DefaultDescriptor;
        
        // RzSpinner Family
        RzSpinner = RizzyUI.RzSpinner.DefaultDescriptor;

        // RzSkeleton Family
        RzSkeleton = RizzyUI.RzSkeleton.DefaultDescriptor;

        // RzShineBorder Family
        RzShineBorder = RizzyUI.RzShineBorder.DefaultDescriptor;

        // RzSteps Family
        RzSteps = RizzyUI.RzSteps.DefaultDescriptor;

        // RzSwitch Family
        RzSwitch = RizzyUI.RzSwitchStyles.DefaultDescriptor;

        // RzSlider Family
        RzSlider = RizzyUI.RzSlider.DefaultDescriptor;

        // RzToggle Family
        RzToggle = RizzyUI.RzToggle.DefaultDescriptor;

        // RzTable Family
        RzTable = RizzyUI.RzTableStyles.DefaultDescriptor;
        RzDataTable = RizzyUI.RzDataTableStyles.DefaultDescriptor;
        DataTableSortToggle = RizzyUI.DataTableSortToggle.DefaultDescriptor;
        DataTableSortIcon = RizzyUI.DataTableSortIcon.DefaultDescriptor;
        DataTableSelectAllCheckbox = RizzyUI.DataTableSelectAllCheckbox.DefaultDescriptor;
        DataTableRowSelectCheckbox = RizzyUI.DataTableRowSelectCheckbox.DefaultDescriptor;
        DataTableSelectionHeaderCell = RizzyUI.DataTableSelectionHeaderCell.DefaultDescriptor;
        DataTableSelectionCell = RizzyUI.DataTableSelectionCell.DefaultDescriptor;
        TableBody = RizzyUI.TableBodyStyles.DefaultDescriptor;
        TableCell = RizzyUI.TableCellStyles.DefaultDescriptor;
        TableHeader = RizzyUI.TableHeaderStyles.DefaultDescriptor;
        TableHeaderCell = RizzyUI.TableHeaderCellStyles.DefaultDescriptor;
        TableFooter = RizzyUI.TableFooterStyles.DefaultDescriptor;
        TableRow = RizzyUI.TableRowStyles.DefaultDescriptor;
        TablePagination = RizzyUI.TablePaginationStyles.DefaultDescriptor;
        TableCaption = RizzyUI.TableCaptionStyles.DefaultDescriptor;

        // RzTabs Family
        RzTabs = RizzyUI.RzTabs.DefaultDescriptor;
        TabsList = RizzyUI.TabsList.DefaultDescriptor;
        TabsTrigger = RizzyUI.TabsTrigger.DefaultDescriptor;
        TabsContent = RizzyUI.TabsContent.DefaultDescriptor;

        // RzToggleGroup Family
        RzToggleGroup = RizzyUI.RzToggleGroup.DefaultDescriptor;
        ToggleGroupItem = RizzyUI.ToggleGroupItem.DefaultDescriptor;

        // RzHoverCard Family
        RzHoverCard = RizzyUI.RzHoverCard.DefaultDescriptor;
        HoverCardTrigger = RizzyUI.HoverCardTrigger.DefaultDescriptor;
        HoverCardContent = RizzyUI.HoverCardContent.DefaultDescriptor;

        // RzContextMenu Family
        RzContextMenu = RizzyUI.RzContextMenu.DefaultDescriptor;
        ContextMenuTrigger = RizzyUI.ContextMenuTrigger.DefaultDescriptor;
        ContextMenuContent = RizzyUI.ContextMenuContent.DefaultDescriptor;
        ContextMenuItem = RizzyUI.ContextMenuItem.DefaultDescriptor;
        ContextMenuCheckboxItem = RizzyUI.ContextMenuCheckboxItem.DefaultDescriptor;
        ContextMenuRadioGroup = RizzyUI.ContextMenuRadioGroup.DefaultDescriptor;
        ContextMenuRadioItem = RizzyUI.ContextMenuRadioItem.DefaultDescriptor;
        ContextMenuLabel = RizzyUI.ContextMenuLabel.DefaultDescriptor;
        ContextMenuSeparator = RizzyUI.ContextMenuSeparator.DefaultDescriptor;
        ContextMenuShortcut = RizzyUI.ContextMenuShortcut.DefaultDescriptor;
        ContextMenuGroup = RizzyUI.ContextMenuGroup.DefaultDescriptor;
        ContextMenuSub = RizzyUI.ContextMenuSub.DefaultDescriptor;
        ContextMenuSubTrigger = RizzyUI.ContextMenuSubTrigger.DefaultDescriptor;
        ContextMenuSubContent = RizzyUI.ContextMenuSubContent.DefaultDescriptor;

        // RzResizablePanelGroup Family
        RzResizablePanelGroup = RizzyUI.RzResizablePanelGroup.DefaultDescriptor;
        ResizablePanel = RizzyUI.ResizablePanel.DefaultDescriptor;
        ResizableHandle = RizzyUI.ResizableHandle.DefaultDescriptor;

        // RzMessage Family
        RzMessage = RizzyUI.RzMessage.DefaultDescriptor;
        MessageGroup = RizzyUI.MessageGroup.DefaultDescriptor;
        MessageAvatar = RizzyUI.MessageAvatar.DefaultDescriptor;
        MessageContent = RizzyUI.MessageContent.DefaultDescriptor;
        MessageHeader = RizzyUI.MessageHeader.DefaultDescriptor;
        MessageFooter = RizzyUI.MessageFooter.DefaultDescriptor;

        // RzBubble Family
        RzBubble = RizzyUI.RzBubble.DefaultDescriptor;
        BubbleGroup = RizzyUI.BubbleGroup.DefaultDescriptor;
        BubbleContent = RizzyUI.BubbleContent.DefaultDescriptor;
        BubbleReactions = RizzyUI.BubbleReactions.DefaultDescriptor;

        // RzMarker Family
        RzMarker = RizzyUI.RzMarker.DefaultDescriptor;
        MarkerIcon = RizzyUI.MarkerIcon.DefaultDescriptor;
        MarkerContent = RizzyUI.MarkerContent.DefaultDescriptor;

        // RzAttachment Family
        RzAttachment = RizzyUI.RzAttachment.DefaultDescriptor;
        AttachmentGroup = RizzyUI.AttachmentGroup.DefaultDescriptor;
        AttachmentMedia = RizzyUI.AttachmentMedia.DefaultDescriptor;
        AttachmentContent = RizzyUI.AttachmentContent.DefaultDescriptor;
        AttachmentTitle = RizzyUI.AttachmentTitle.DefaultDescriptor;
        AttachmentDescription = RizzyUI.AttachmentDescription.DefaultDescriptor;
        AttachmentActions = RizzyUI.AttachmentActions.DefaultDescriptor;
        AttachmentAction = RizzyUI.AttachmentAction.DefaultDescriptor;
        AttachmentTrigger = RizzyUI.AttachmentTrigger.DefaultDescriptor;

        // RzCodeBlock Family
        RzCodeBlock = RizzyUI.RzCodeBlock.DefaultDescriptor;
        CodeBlockHeader = RizzyUI.CodeBlockHeader.DefaultDescriptor;
        CodeBlockTitle = RizzyUI.CodeBlockTitle.DefaultDescriptor;
        CodeBlockActions = RizzyUI.CodeBlockActions.DefaultDescriptor;
        CodeBlockFooter = RizzyUI.CodeBlockFooter.DefaultDescriptor;
        CodeBlockContent = RizzyUI.CodeBlockContent.DefaultDescriptor;
        CodeBlockLine = RizzyUI.CodeBlockLine.DefaultDescriptor;
        CodeBlockCopyButton = RizzyUI.CodeBlockCopyButton.DefaultDescriptor;

        // RzMessageScroller Family
        RzMessageScroller = RizzyUI.RzMessageScroller.DefaultDescriptor;
        MessageScrollerViewport = RizzyUI.MessageScrollerViewport.DefaultDescriptor;
        MessageScrollerContent = RizzyUI.MessageScrollerContent.DefaultDescriptor;
        MessageScrollerItem = RizzyUI.MessageScrollerItem.DefaultDescriptor;
        MessageScrollerButton = RizzyUI.MessageScrollerButton.DefaultDescriptor;

        // RzTrace Family
        RzTrace = RizzyUI.RzTrace.DefaultDescriptor;
        TraceLine = RizzyUI.TraceLine.DefaultDescriptor;
        TraceIcon = RizzyUI.TraceIcon.DefaultDescriptor;
        TraceTitle = RizzyUI.TraceTitle.DefaultDescriptor;
        TraceDescription = RizzyUI.TraceDescription.DefaultDescriptor;
        TraceCollapsible = RizzyUI.TraceCollapsible.DefaultDescriptor;
        TraceCollapsibleTrigger = RizzyUI.TraceCollapsibleTrigger.DefaultDescriptor;
        TraceCollapsibleContent = RizzyUI.TraceCollapsibleContent.DefaultDescriptor;

        // RzQuestionnaire Family
        RzQuestionnaire = RizzyUI.RzQuestionnaire.DefaultDescriptor;
        QuestionnaireProgress = RizzyUI.QuestionnaireProgress.DefaultDescriptor;
        QuestionnaireItem = RizzyUI.QuestionnaireItem.DefaultDescriptor;
        QuestionnaireTitle = RizzyUI.QuestionnaireTitle.DefaultDescriptor;
        QuestionnaireDescription = RizzyUI.QuestionnaireDescription.DefaultDescriptor;
        QuestionnaireChoices = RizzyUI.QuestionnaireChoices.DefaultDescriptor;
        QuestionnaireChoice = RizzyUI.QuestionnaireChoice.DefaultDescriptor;
        QuestionnaireChoiceDescription = RizzyUI.QuestionnaireChoiceDescription.DefaultDescriptor;
        QuestionnaireInput = RizzyUI.QuestionnaireInput.DefaultDescriptor;
        QuestionnaireError = RizzyUI.QuestionnaireError.DefaultDescriptor;
        QuestionnaireActions = RizzyUI.QuestionnaireActions.DefaultDescriptor;
        QuestionnairePrevious = RizzyUI.QuestionnairePrevious.DefaultDescriptor;
        QuestionnaireSkip = RizzyUI.QuestionnaireSkip.DefaultDescriptor;
        QuestionnaireNext = RizzyUI.QuestionnaireNext.DefaultDescriptor;
        QuestionnaireSubmit = RizzyUI.QuestionnaireSubmit.DefaultDescriptor;

        // RzThemeScope Family
        RzThemeScope = RizzyUI.RzThemeScope.DefaultDescriptor;

        // Typography Family
        RzAnimatedGradientText = RizzyUI.RzAnimatedGradientText.DefaultDescriptor;
        RzHeading = RizzyUI.RzHeading.DefaultDescriptor;
        RzHighlighter = RizzyUI.RzHighlighter.DefaultDescriptor;
        RzKbd = RizzyUI.RzKbd.DefaultDescriptor;
        RzKbdGroup = RizzyUI.RzKbdGroup.DefaultDescriptor;
        RzAuroraText = RizzyUI.RzAuroraText.DefaultDescriptor;
        RzParagraph = RizzyUI.RzParagraph.DefaultDescriptor;
    }

    /// <summary>
    ///     Initializes a new instance of the <see cref="RzTheme" /> class as a copy of <paramref name="source" />.
    ///     Every component style definition is copied, and <see cref="Light" />, <see cref="Dark" /> and
    ///     <see cref="AdditionalProperties" /> are copied rather than shared, so changing the copy never changes
    ///     <paramref name="source" />. A derived theme can call it to start from an existing theme, then set
    ///     <see cref="Name" />, <see cref="ThemeCode" /> or any other property in its own constructor.
    /// </summary>
    /// <param name="source">The theme to copy.</param>
    /// <exception cref="ArgumentNullException">Thrown when <paramref name="source" /> is <see langword="null" />.</exception>
    protected RzTheme(RzTheme source)
    {
        ArgumentNullException.ThrowIfNull(source);

        Name = source.Name;
        ThemeCode = source.ThemeCode;
        Radius = source.Radius;
        FontSans = source.FontSans;
        FontSerif = source.FontSerif;
        FontMono = source.FontMono;
        FontHeading = source.FontHeading;
        Spacing = source.Spacing;
        Defaults = source.Defaults.Copy();
        Light = source.Light?.Copy()!;
        Dark = source.Dark?.Copy()!;
        AdditionalProperties = source.AdditionalProperties is null
            ? null
            : new Dictionary<string, string>(source.AdditionalProperties, source.AdditionalProperties.Comparer);

        foreach (var property in StyleProviderProperties)
        {
            property.SetValue(this, property.GetValue(source));
        }

        CopyDerivedStyles(source);
    }

    /// <summary>
    ///     Returns a copy of this theme with <paramref name="configure" /> applied to it. The original theme is not
    ///     changed, so this is the safe way to adjust a shared instance such as <see cref="VercelTheme" /> or a theme
    ///     loaded with <see cref="ThemeLoader" />.
    /// </summary>
    /// <param name="configure">Changes to make to the copy, for example replacing a component's style definition.</param>
    /// <returns>A new <see cref="RzTheme" /> with the changes applied.</returns>
    /// <exception cref="ArgumentNullException">Thrown when <paramref name="configure" /> is <see langword="null" />.</exception>
    /// <example>
    ///     <code>
    ///     config.DefaultTheme = RzTheme.VercelTheme.With(theme =>
    ///     {
    ///         theme.Radius = "1rem";
    ///         theme.RzButton = pillButton;
    ///     });
    ///     </code>
    /// </example>
    public RzTheme With(Action<RzTheme> configure)
    {
        ArgumentNullException.ThrowIfNull(configure);

        var copy = new RzTheme(this);
        configure(copy);
        return copy;
    }

    // Every component style definition, found once so the copy constructor never misses one that is added later.
    private static readonly PropertyInfo[] StyleProviderProperties = typeof(RzTheme)
        .GetProperties(BindingFlags.Public | BindingFlags.Instance)
        .Where(property => property is { CanRead: true, CanWrite: true, PropertyType.IsGenericType: true }
                           && property.PropertyType.GetGenericTypeDefinition() == typeof(TvDescriptor<,>)
                           && !IsDerivedStyle(property))
        .ToArray();

    /// <summary>
    ///     Gets the full, human-readable name of the theme (e.g., "Arctic", "High Contrast").
    /// </summary>
    public string Name { get; init; }

    /// <summary>
    ///     Gets the short code name of the theme (lowercase, no spaces, e.g., "arctic", "highcontrast").
    ///     Used internally, such as for generating theme-specific CSS token names.
    /// </summary>
    public string ThemeCode { get; init; }

    /// <summary>
    ///     Gets or sets the color scheme definitions for the light mode variant of the theme.
    /// </summary>
    public RzThemeVariant Light { get; set; } = new();

    /// <summary>
    ///     Gets or sets the color scheme definitions for the dark mode variant of the theme.
    /// </summary>
    public RzThemeVariant Dark { get; set; } = new();

    /// <summary>
    ///     Gets or sets the default border radius value used across components (e.g., "6px", "0.5rem"). It maps to
    ///     <c>--radius</c> and applies in light and dark mode, over the <see cref="RzThemeVariant.Radius" /> of
    ///     <see cref="Light" /> and <see cref="Dark" />. Leave it empty to use the variants' values.
    /// </summary>
    public string Radius { get; set; }

    /// <summary>
    ///     Gets or sets the sans-serif font family used across components (e.g., <c>"Geist, sans-serif"</c>). It maps to
    ///     <c>--font-sans</c>, Tailwind's default font, and applies in light and dark mode over the
    ///     <see cref="RzThemeVariant.FontSans" /> of <see cref="Light" /> and <see cref="Dark" />. Leave it
    ///     <see langword="null" /> to use the variants' values. The font itself must be loaded by the page.
    /// </summary>
    public string? FontSans { get; set; }

    /// <summary>
    ///     Gets or sets the serif font family (the <c>font-serif</c> utility). It maps to <c>--font-serif</c> and
    ///     applies in light and dark mode over the variants' <see cref="RzThemeVariant.FontSerif" />. Leave it
    ///     <see langword="null" /> to use the variants' values.
    /// </summary>
    public string? FontSerif { get; set; }

    /// <summary>
    ///     Gets or sets the monospace font family (the <c>font-mono</c> utility, used for code and keyboard keys). It
    ///     maps to <c>--font-mono</c> and applies in light and dark mode over the variants'
    ///     <see cref="RzThemeVariant.FontMono" />. Leave it <see langword="null" /> to use the variants' values.
    /// </summary>
    public string? FontMono { get; set; }

    /// <summary>
    ///     Gets or sets the font family for headings: card, dialog and alert titles and other elements shadcn/ui sets in
    ///     its heading font (the <c>font-heading</c> utility). It maps to <c>--font-heading</c> and applies in light and
    ///     dark mode. Leave it <see langword="null" /> for headings in the sans font. The font itself must be loaded by
    ///     the page.
    /// </summary>
    public string? FontHeading { get; set; }

    /// <summary>
    ///     Gets or sets Tailwind's spacing unit (<c>--spacing</c>, <c>0.25rem</c> by default). Every padding, margin,
    ///     gap, width and height utility is a multiple of it (<c>p-4</c> is four units), so a smaller value makes every
    ///     component more compact and a larger one more open. Text sizes do not change. Leave it
    ///     <see langword="null" /> to keep the stylesheet's value.
    /// </summary>
    public string? Spacing { get; set; }

    /// <summary>
    ///     Gets the default parameter values this theme gives its components, for example a smaller default
    ///     <see cref="RzButton.Size" />. A value set in the markup always wins over a default.
    /// </summary>
    public RzComponentDefaults Defaults { get; } = new();

    /// <summary>
    /// Any additional variables that should be applied to elements using this theme
    /// </summary>
    public Dictionary<string, string>? AdditionalProperties { get; init; }

    /// <summary>
    ///     Gets the default Arctic theme instance.
    /// </summary>
    public static RzTheme Default => ArcticTheme;

    /// <summary>
    ///     Gets a new instance of the Arctic theme.
    /// </summary>
    public static RzTheme ArcticTheme => new ArcticTheme();

    /// <summary>
    /// Vercel theme instance, loaded from embedded resource.
    /// </summary>
    public static RzTheme VercelTheme => VercelThemeInstance.Value;

    // Parsed once from the embedded JSON (RZUI-036), like the other built-in themes it is an
    // application-wide instance.
    private static readonly Lazy<RzTheme> VercelThemeInstance = new(() =>
        ThemeLoader.LoadFromEmbeddedResourceAsync(typeof(RzTheme).Assembly, "RizzyUI.Themes.vercel.json").GetAwaiter().GetResult()!);
}

#pragma warning restore CS8618
