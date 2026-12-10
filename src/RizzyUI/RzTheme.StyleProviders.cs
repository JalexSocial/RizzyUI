using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// This partial class for RzTheme contains all the style provider properties for the RizzyUI components.
/// Each property holds a TvDescriptor that defines the default styling, slots, and variants for a component.
/// </summary>
public partial class RzTheme
{
    #region Data Table Components

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TableBody"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TableBodySlots>, TableBodySlots> TableBody { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TableCell"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TableCellSlots>, TableCellSlots> TableCell { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TableHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TableHeaderSlots>, TableHeaderSlots> TableHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TableHeaderCell"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TableHeaderCellSlots>, TableHeaderCellSlots> TableHeaderCell { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TableFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TableFooterSlots>, TableFooterSlots> TableFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TablePagination"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TablePaginationSlots>, TablePaginationSlots> TablePagination { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TableCaption"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TableCaptionSlots>, TableCaptionSlots> TableCaption { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TableRow"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TableRowSlots>, TableRowSlots> TableRow { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzTable"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzTableSlots>, RzTableSlots> RzTable { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzDataTable{TItem}"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzDataTableSlots>, RzDataTableSlots> RzDataTable { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DataTableSortToggle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DataTableSortToggle.Slots>, DataTableSortToggle.Slots> DataTableSortToggle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DataTableSortIcon"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DataTableSortIcon.Slots>, DataTableSortIcon.Slots> DataTableSortIcon { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DataTableSelectAllCheckbox"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DataTableSelectAllCheckbox.Slots>, DataTableSelectAllCheckbox.Slots> DataTableSelectAllCheckbox { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DataTableRowSelectCheckbox"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DataTableRowSelectCheckbox.Slots>, DataTableRowSelectCheckbox.Slots> DataTableRowSelectCheckbox { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DataTableSelectionHeaderCell"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DataTableSelectionHeaderCell.Slots>, DataTableSelectionHeaderCell.Slots> DataTableSelectionHeaderCell { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DataTableSelectionCell"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DataTableSelectionCell.Slots>, DataTableSelectionCell.Slots> DataTableSelectionCell { get; set; }

    #endregion

    #region Display Components

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzAvatar"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzAvatar.Slots>, RzAvatar.Slots> RzAvatar { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AvatarBadge"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AvatarBadge.Slots>, AvatarBadge.Slots> AvatarBadge { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AvatarGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AvatarGroup.Slots>, AvatarGroup.Slots> AvatarGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AvatarGroupCount"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AvatarGroupCount.Slots>, AvatarGroupCount.Slots> AvatarGroupCount { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzBadge"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzBadge.Slots>, RzBadge.Slots> RzBadge { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzChart"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzChart.Slots>, RzChart.Slots> RzChart { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzMarquee"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzMarquee.Slots>, RzMarquee.Slots> RzMarquee { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzConfetti"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzConfetti.Slots>, RzConfetti.Slots> RzConfetti { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzIndicator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzIndicator.Slots>, RzIndicator.Slots> RzIndicator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzProgress"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzProgress.Slots>, RzProgress.Slots> RzProgress { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ProgressIndicator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ProgressIndicator.Slots>, ProgressIndicator.Slots> ProgressIndicator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ProgressLabel"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ProgressLabel.Slots>, ProgressLabel.Slots> ProgressLabel { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzNumberTicker"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzNumberTicker.Slots>, RzNumberTicker.Slots> RzNumberTicker { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSeparator.Slots>, RzSeparator.Slots> RzSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzTypingAnimation"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzTypingAnimation.Slots>, RzTypingAnimation.Slots> RzTypingAnimation { get; set; }

    #endregion

    #region Document Components

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzArticle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzArticle.Slots>, RzArticle.Slots> RzArticle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzBrowser"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzBrowser.Slots>, RzBrowser.Slots> RzBrowser { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCodeViewer"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCodeViewer.Slots>, RzCodeViewer.Slots> RzCodeViewer { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzEmbeddedPreview"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzEmbeddedPreview.Slots>, RzEmbeddedPreview.Slots> RzEmbeddedPreview { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzEventViewer"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzEventViewer.Slots>, RzEventViewer.Slots> RzEventViewer { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzMarkdown"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzMarkdown.Slots>, RzMarkdown.Slots> RzMarkdown { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzQuickReference"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzQuickReference.Slots>, RzQuickReference.Slots> RzQuickReference { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzQuickReferenceContainer"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzQuickReferenceContainer.Slots>, RzQuickReferenceContainer.Slots> RzQuickReferenceContainer { get; set; }

    #endregion

    #region Feedback Components

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AlertDescription.Slots>, AlertDescription.Slots> AlertDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDialogAction"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<AlertDialogAction.Slots>, AlertDialogAction.Slots> AlertDialogAction { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDialogCancel"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<AlertDialogCancel.Slots>, AlertDialogCancel.Slots> AlertDialogCancel { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDialogContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AlertDialogContent.Slots>, AlertDialogContent.Slots> AlertDialogContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDialogDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AlertDialogDescription.Slots>, AlertDialogDescription.Slots> AlertDialogDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDialogFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AlertDialogFooter.Slots>, AlertDialogFooter.Slots> AlertDialogFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDialogHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AlertDialogHeader.Slots>, AlertDialogHeader.Slots> AlertDialogHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDialogMedia"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AlertDialogMedia.Slots>, AlertDialogMedia.Slots> AlertDialogMedia { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertAction"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AlertAction.Slots>, AlertAction.Slots> AlertAction { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDialogTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AlertDialogTitle.Slots>, AlertDialogTitle.Slots> AlertDialogTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertDialogTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<AlertDialogTrigger.Slots>, AlertDialogTrigger.Slots> AlertDialogTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AlertTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AlertTitle.Slots>, AlertTitle.Slots> AlertTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DialogClose"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<DialogClose.Slots>, DialogClose.Slots> DialogClose { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DialogContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DialogContent.Slots>, DialogContent.Slots> DialogContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DialogDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DialogDescription.Slots>, DialogDescription.Slots> DialogDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DialogFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DialogFooter.Slots>, DialogFooter.Slots> DialogFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DialogHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DialogHeader.Slots>, DialogHeader.Slots> DialogHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DialogTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DialogTitle.Slots>, DialogTitle.Slots> DialogTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DialogTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<DialogTrigger.Slots>, DialogTrigger.Slots> DialogTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.EmptyContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<EmptyContent.Slots>, EmptyContent.Slots> EmptyContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.EmptyDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<EmptyDescription.Slots>, EmptyDescription.Slots> EmptyDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.EmptyHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<EmptyHeader.Slots>, EmptyHeader.Slots> EmptyHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.EmptyMedia"/> component. </summary>
    public virtual TvDescriptor<RzComponent<EmptyMedia.Slots>, EmptyMedia.Slots> EmptyMedia { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.EmptyTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<EmptyTitle.Slots>, EmptyTitle.Slots> EmptyTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PopoverContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PopoverContent.Slots>, PopoverContent.Slots> PopoverContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PopoverHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PopoverHeader.Slots>, PopoverHeader.Slots> PopoverHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PopoverTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PopoverTitle.Slots>, PopoverTitle.Slots> PopoverTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PopoverDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PopoverDescription.Slots>, PopoverDescription.Slots> PopoverDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PopoverTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<PopoverTrigger.Slots>, PopoverTrigger.Slots> PopoverTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzAlert"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzAlert.Slots>, RzAlert.Slots> RzAlert { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzToastProvider"/> component and JavaScript-rendered toast items. </summary>
    public virtual TvDescriptor<RzComponent<RzToastProviderSlots>, RzToastProviderSlots> RzToastProvider { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzAlertDialog"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzAlertDialog.Slots>, RzAlertDialog.Slots> RzAlertDialog { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzDialog"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzDialog.Slots>, RzDialog.Slots> RzDialog { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzEmpty"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzEmpty.Slots>, RzEmpty.Slots> RzEmpty { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzPopover"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzPopover.Slots>, RzPopover.Slots> RzPopover { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzTooltip"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzTooltip.Slots>, RzTooltip.Slots> RzTooltip { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TooltipTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<TooltipTrigger.Slots>, TooltipTrigger.Slots> TooltipTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TooltipContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TooltipContent.Slots>, TooltipContent.Slots> TooltipContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TooltipProvider"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TooltipProvider.Slots>, TooltipProvider.Slots> TooltipProvider { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSheet"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSheet.Slots>, RzSheet.Slots> RzSheet { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSpinner"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSpinner.Slots>, RzSpinner.Slots> RzSpinner { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSkeleton"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSkeleton.Slots>, RzSkeleton.Slots> RzSkeleton { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzShineBorder"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzShineBorder.Slots>, RzShineBorder.Slots> RzShineBorder { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SheetClose"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<SheetClose.Slots>, SheetClose.Slots> SheetClose { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SheetContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SheetContent.Slots>, SheetContent.Slots> SheetContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SheetDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SheetDescription.Slots>, SheetDescription.Slots> SheetDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SheetFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SheetFooter.Slots>, SheetFooter.Slots> SheetFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SheetHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SheetHeader.Slots>, SheetHeader.Slots> SheetHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SheetTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SheetTitle.Slots>, SheetTitle.Slots> SheetTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SheetTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<SheetTrigger.Slots>, SheetTrigger.Slots> SheetTrigger { get; set; }

    #endregion

    #region Form Components

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzClipboard"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<RzClipboard.Slots>, RzClipboard.Slots> RzClipboard { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ClipboardTrigger"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ClipboardTrigger.Slots>, ClipboardTrigger.Slots> ClipboardTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ClipboardFeedback"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ClipboardFeedback.Slots>, ClipboardFeedback.Slots> ClipboardFeedback { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzBackToTop"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<RzBackToTop.Slots>, RzBackToTop.Slots> RzBackToTop { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzButton"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzButton.Slots>, RzButton.Slots> RzButton { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzButtonGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzButtonGroup.Slots>, RzButtonGroup.Slots> RzButtonGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ButtonGroupSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ButtonGroupSeparator.Slots>, ButtonGroupSeparator.Slots> ButtonGroupSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ButtonGroupText"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<ButtonGroupText.Slots>, ButtonGroupText.Slots> ButtonGroupText { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCalendar"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCalendar.Slots>, RzCalendar.Slots> RzCalendar { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCalendarProvider"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCalendarProvider.Slots>, RzCalendarProvider.Slots> RzCalendarProvider { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzDateEdit"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzDateEdit.Slots>, RzDateEdit.Slots> RzDateEdit { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzColorPickerProvider"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzColorPickerProvider.Slots>, RzColorPickerProvider.Slots> RzColorPickerProvider { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzColorPickerTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<RzColorPickerTrigger.Slots>, RzColorPickerTrigger.Slots> RzColorPickerTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzInputColor"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzInputColor.Slots>, RzInputColor.Slots> RzInputColor { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzColorSwatch"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzColorSwatch.Slots>, RzColorSwatch.Slots> RzColorSwatch { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzFormSection"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzFormSection.Slots>, RzFormSection.Slots> RzFormSection { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSwitch"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSwitchSlots>, RzSwitchSlots> RzSwitch { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSlider"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSlider.Slots>, RzSlider.Slots> RzSlider { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzToggle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzToggle.Slots>, RzToggle.Slots> RzToggle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzNativeSelect{TValue}"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzNativeSelectSlots>, RzNativeSelectSlots> RzNativeSelect { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSelect"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSelect.Slots>, RzSelect.Slots> RzSelect { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SelectTrigger"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SelectTrigger.Slots>, SelectTrigger.Slots> SelectTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SelectValue"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SelectValue.Slots>, SelectValue.Slots> SelectValue { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SelectContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SelectContent.Slots>, SelectContent.Slots> SelectContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SelectGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SelectGroup.Slots>, SelectGroup.Slots> SelectGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SelectLabel"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SelectLabel.Slots>, SelectLabel.Slots> SelectLabel { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SelectItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SelectItem.Slots>, SelectItem.Slots> SelectItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SelectSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SelectSeparator.Slots>, SelectSeparator.Slots> SelectSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzDrawer"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzDrawer.Slots>, RzDrawer.Slots> RzDrawer { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DrawerTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<DrawerTrigger.Slots>, DrawerTrigger.Slots> DrawerTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DrawerContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DrawerContent.Slots>, DrawerContent.Slots> DrawerContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DrawerHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DrawerHeader.Slots>, DrawerHeader.Slots> DrawerHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DrawerFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DrawerFooter.Slots>, DrawerFooter.Slots> DrawerFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DrawerTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DrawerTitle.Slots>, DrawerTitle.Slots> DrawerTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DrawerDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DrawerDescription.Slots>, DrawerDescription.Slots> DrawerDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DrawerClose"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<DrawerClose.Slots>, DrawerClose.Slots> DrawerClose { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzFieldSet"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzFieldSet.Slots>, RzFieldSet.Slots> RzFieldSet { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.FieldLegend"/> component. </summary>
    public virtual TvDescriptor<RzComponent<FieldLegend.Slots>, FieldLegend.Slots> FieldLegend { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RzFieldGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzFieldGroup.Slots>, RzFieldGroup.Slots> FieldGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.Field"/> component. </summary>
    public virtual TvDescriptor<RzComponent<FieldSlots>, FieldSlots> Field { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.FieldContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<FieldContent.Slots>, FieldContent.Slots> FieldContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.FieldLabel{TValue}"/> component. </summary>
    public virtual TvDescriptor<RzComponent<FieldLabelSlots>, FieldLabelSlots> FieldLabel { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.FieldTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<FieldTitle.Slots>, FieldTitle.Slots> FieldTitle { get; set; }

    /// <summary> Gets or sets the style definitions for the <c>RzInput</c> component. </summary>
    public virtual TvDescriptor<RzComponent<FormInputSlots>, FormInputSlots> RzInput { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzInputTextArea"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzInputTextArea.Slots>, RzInputTextArea.Slots> RzInputTextArea { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzFileInput"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzFileInput.Slots>, RzFileInput.Slots> RzFileInput { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzInputOTP"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzInputOTP.Slots>, RzInputOTP.Slots> RzInputOTP { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.InputOTPGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<InputOTPGroup.Slots>, InputOTPGroup.Slots> InputOTPGroup { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.InputOTPSlot"/> component. </summary>
    public virtual TvDescriptor<RzComponent<InputOTPSlot.Slots>, InputOTPSlot.Slots> InputOTPSlot { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.InputOTPSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<InputOTPSeparator.Slots>, InputOTPSeparator.Slots> InputOTPSeparator { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RzInputCheckbox"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzInputCheckbox.Slots>, RzInputCheckbox.Slots> RzCheckbox { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCheckboxGroup{TValue}"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCheckboxGroupSlots>, RzCheckboxGroupSlots> RzCheckboxGroup { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCheckboxGroupItem{TValue}"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCheckboxGroupItemSlots>, RzCheckboxGroupItemSlots> RzCheckboxGroupItem { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CheckboxGroupItemIndicator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CheckboxGroupItemIndicator.Slots>, CheckboxGroupItemIndicator.Slots> CheckboxGroupItemIndicator { get; set; }


    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzRadioGroup{TValue}"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzRadioGroupSlots>, RzRadioGroupSlots> RzRadioGroup { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RadioGroupItem{TValue}"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RadioGroupItemSlots>, RadioGroupItemSlots> RadioGroupItem { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RadioGroupItemIndicator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RadioGroupItemIndicator.Slots>, RadioGroupItemIndicator.Slots> RadioGroupItemIndicator { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.FieldDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<FieldDescription.Slots>, FieldDescription.Slots> FieldDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.FieldSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<FieldSeparator.Slots>, FieldSeparator.Slots> FieldSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.FieldError"/> component. </summary>
    public virtual TvDescriptor<RzComponent<FieldError.Slots>, FieldError.Slots> FieldError { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.Label"/> component. </summary>
    public virtual TvDescriptor<RzComponent<Label.Slots>, Label.Slots> Label { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzInputGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzInputGroup.Slots>, RzInputGroup.Slots> RzInputGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.InputGroupAddon"/> component. </summary>
    public virtual TvDescriptor<RzComponent<InputGroupAddonSlots>, InputGroupAddonSlots> InputGroupAddon { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.InputGroupButton"/> component. </summary>
    public virtual TvDescriptor<RzComponent<InputGroupButtonSlots>, InputGroupButtonSlots> InputGroupButton { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.InputGroupText"/> component. </summary>
    public virtual TvDescriptor<RzComponent<InputGroupText.Slots>, InputGroupText.Slots> InputGroupText { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.InputGroupInput"/> component. </summary>
    public virtual TvDescriptor<RzComponent<InputGroupInput.Slots>, InputGroupInput.Slots> InputGroupInput { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.InputGroupTextarea"/> component. </summary>
    public virtual TvDescriptor<RzComponent<InputGroupTextarea.Slots>, InputGroupTextarea.Slots> InputGroupTextarea { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCombobox{TItem, TValue}"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzComboboxSlots>, RzComboboxSlots> RzCombobox { get; set; }

    #endregion

    #region Layout Components

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AccordionItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AccordionItem.Slots>, AccordionItem.Slots> AccordionItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CardAction"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CardAction.Slots>, CardAction.Slots> CardAction { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CardContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CardContent.Slots>, CardContent.Slots> CardContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CardDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CardDescription.Slots>, CardDescription.Slots> CardDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CardFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CardFooter.Slots>, CardFooter.Slots> CardFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CardHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CardHeader.Slots>, CardHeader.Slots> CardHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CardTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CardTitle.Slots>, CardTitle.Slots> CardTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CarouselContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CarouselContent.Slots>, CarouselContent.Slots> CarouselContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CarouselItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CarouselItem.Slots>, CarouselItem.Slots> CarouselItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CarouselNext"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<CarouselNext.Slots>, CarouselNext.Slots> CarouselNext { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CarouselPrevious"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<CarouselPrevious.Slots>, CarouselPrevious.Slots> CarouselPrevious { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CollapsibleContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CollapsibleContent.Slots>, CollapsibleContent.Slots> CollapsibleContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CollapsibleTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<CollapsibleTrigger.Slots>, CollapsibleTrigger.Slots> CollapsibleTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ItemActions"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ItemActions.Slots>, ItemActions.Slots> ItemActions { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ItemContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ItemContent.Slots>, ItemContent.Slots> ItemContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ItemDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ItemDescription.Slots>, ItemDescription.Slots> ItemDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ItemFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ItemFooter.Slots>, ItemFooter.Slots> ItemFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ItemHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ItemHeader.Slots>, ItemHeader.Slots> ItemHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ItemMedia"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ItemMedia.Slots>, ItemMedia.Slots> ItemMedia { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzAccordion"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzAccordion.Slots>, RzAccordion.Slots> RzAccordion { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzAspectRatio"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzAspectRatio.Slots>, RzAspectRatio.Slots> RzAspectRatio { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCard"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCard.Slots>, RzCard.Slots> RzCard { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCarousel"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCarousel.Slots>, RzCarousel.Slots> RzCarousel { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCollapsible"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<RzCollapsible.Slots>, RzCollapsible.Slots> RzCollapsible { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzItem"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<RzItem.Slots>, RzItem.Slots> RzItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzItemGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzItemGroup.Slots>, RzItemGroup.Slots> RzItemGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzItemSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzItemSeparator.Slots>, RzItemSeparator.Slots> RzItemSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSearchButton"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSearchButton.Slots>, RzSearchButton.Slots> RzSearchButton { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSteps"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSteps.Slots>, RzSteps.Slots> RzSteps { get; set; }

    #endregion

    #region Navigation Components

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.BreadcrumbEllipsis"/> component. </summary>
    public virtual TvDescriptor<RzComponent<BreadcrumbEllipsis.Slots>, BreadcrumbEllipsis.Slots> BreadcrumbEllipsis { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.BreadcrumbItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<BreadcrumbItem.Slots>, BreadcrumbItem.Slots> BreadcrumbItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.BreadcrumbLink"/> component. </summary>
    public virtual TvDescriptor<RzComponent<BreadcrumbLink.Slots>, BreadcrumbLink.Slots> BreadcrumbLink { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.BreadcrumbList"/> component. </summary>
    public virtual TvDescriptor<RzComponent<BreadcrumbList.Slots>, BreadcrumbList.Slots> BreadcrumbList { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.BreadcrumbPage"/> component. </summary>
    public virtual TvDescriptor<RzComponent<BreadcrumbPage.Slots>, BreadcrumbPage.Slots> BreadcrumbPage { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.BreadcrumbSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<BreadcrumbSeparator.Slots>, BreadcrumbSeparator.Slots> BreadcrumbSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PaginationEllipsis"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PaginationEllipsis.Slots>, PaginationEllipsis.Slots> PaginationEllipsis { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PaginationItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PaginationItem.Slots>, PaginationItem.Slots> PaginationItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PaginationLink"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PaginationLink.Slots>, PaginationLink.Slots> PaginationLink { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PaginationList"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PaginationList.Slots>, PaginationList.Slots> PaginationList { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PaginationNext"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PaginationNext.Slots>, PaginationNext.Slots> PaginationNext { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.PaginationPrevious"/> component. </summary>
    public virtual TvDescriptor<RzComponent<PaginationPrevious.Slots>, PaginationPrevious.Slots> PaginationPrevious { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuContent.Slots>, DropdownMenuContent.Slots> DropdownMenuContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuGroup.Slots>, DropdownMenuGroup.Slots> DropdownMenuGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuItem.Slots>, DropdownMenuItem.Slots> DropdownMenuItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuCheckboxItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuCheckboxItem.Slots>, DropdownMenuCheckboxItem.Slots> DropdownMenuCheckboxItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuRadioGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuRadioGroup.Slots>, DropdownMenuRadioGroup.Slots> DropdownMenuRadioGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuRadioItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuRadioItem.Slots>, DropdownMenuRadioItem.Slots> DropdownMenuRadioItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuLabel"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuLabel.Slots>, DropdownMenuLabel.Slots> DropdownMenuLabel { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuSeparator.Slots>, DropdownMenuSeparator.Slots> DropdownMenuSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuShortcut"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuShortcut.Slots>, DropdownMenuShortcut.Slots> DropdownMenuShortcut { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuSub"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuSub.Slots>, DropdownMenuSub.Slots> DropdownMenuSub { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuSubContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuSubContent.Slots>, DropdownMenuSubContent.Slots> DropdownMenuSubContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuSubTrigger"/> component. </summary>
    public virtual TvDescriptor<RzComponent<DropdownMenuSubTrigger.Slots>, DropdownMenuSubTrigger.Slots> DropdownMenuSubTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.DropdownMenuTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<DropdownMenuTrigger.Slots>, DropdownMenuTrigger.Slots> DropdownMenuTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarCheckboxItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarCheckboxItem.Slots>, MenubarCheckboxItem.Slots> MenubarCheckboxItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarContent.Slots>, MenubarContent.Slots> MenubarContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarGroup.Slots>, MenubarGroup.Slots> MenubarGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarItem.Slots>, MenubarItem.Slots> MenubarItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarLabel"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarLabel.Slots>, MenubarLabel.Slots> MenubarLabel { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarMenu"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarMenu.Slots>, MenubarMenu.Slots> MenubarMenu { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarRadioGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarRadioGroup.Slots>, MenubarRadioGroup.Slots> MenubarRadioGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarRadioItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarRadioItem.Slots>, MenubarRadioItem.Slots> MenubarRadioItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarSeparator.Slots>, MenubarSeparator.Slots> MenubarSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarShortcut"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarShortcut.Slots>, MenubarShortcut.Slots> MenubarShortcut { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarSub"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarSub.Slots>, MenubarSub.Slots> MenubarSub { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarSubContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarSubContent.Slots>, MenubarSubContent.Slots> MenubarSubContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarSubTrigger"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MenubarSubTrigger.Slots>, MenubarSubTrigger.Slots> MenubarSubTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MenubarTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<MenubarTrigger.Slots>, MenubarTrigger.Slots> MenubarTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.NavigationMenuContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<NavigationMenuContent.Slots>, NavigationMenuContent.Slots> NavigationMenuContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.NavigationMenuItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<NavigationMenuItem.Slots>, NavigationMenuItem.Slots> NavigationMenuItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.NavigationMenuLink"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<NavigationMenuLink.Slots>, NavigationMenuLink.Slots> NavigationMenuLink { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.NavigationMenuList"/> component. </summary>
    public virtual TvDescriptor<RzComponent<NavigationMenuList.Slots>, NavigationMenuList.Slots> NavigationMenuList { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.NavigationMenuTrigger"/> component. </summary>
    public virtual TvDescriptor<RzComponent<NavigationMenuTrigger.Slots>, NavigationMenuTrigger.Slots> NavigationMenuTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzBreadcrumb"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzBreadcrumb.Slots>, RzBreadcrumb.Slots> RzBreadcrumb { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzDropdownMenu"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzDropdownMenu.Slots>, RzDropdownMenu.Slots> RzDropdownMenu { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzMenubar"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzMenubar.Slots>, RzMenubar.Slots> RzMenubar { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzLink"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzLink.Slots>, RzLink.Slots> RzLink { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzNavigationMenu"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzNavigationMenu.Slots>, RzNavigationMenu.Slots> RzNavigationMenu { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzPagination"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzPagination.Slots>, RzPagination.Slots> RzPagination { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzScrollArea"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzScrollArea.Slots>, RzScrollArea.Slots> RzScrollArea { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzSidebarProvider"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzSidebarProvider.Slots>, RzSidebarProvider.Slots> RzSidebarProvider { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzTabs"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzTabs.Slots>, RzTabs.Slots> RzTabs { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ScrollBar"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ScrollBar.Slots>, ScrollBar.Slots> ScrollBar { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TabsList"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TabsList.Slots>, TabsList.Slots> TabsList { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TabsTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<TabsTrigger.Slots>, TabsTrigger.Slots> TabsTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TabsContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TabsContent.Slots>, TabsContent.Slots> TabsContent { get; set; }    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.Sidebar"/> component. </summary>
    public virtual TvDescriptor<RzComponent<Sidebar.Slots>, Sidebar.Slots> Sidebar { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarContent.Slots>, SidebarContent.Slots> SidebarContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarFooter.Slots>, SidebarFooter.Slots> SidebarFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarGroup.Slots>, SidebarGroup.Slots> SidebarGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarGroupContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarGroupContent.Slots>, SidebarGroupContent.Slots> SidebarGroupContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarGroupLabel"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<SidebarGroupLabel.Slots>, SidebarGroupLabel.Slots> SidebarGroupLabel { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarHeader.Slots>, SidebarHeader.Slots> SidebarHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarInset"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarInset.Slots>, SidebarInset.Slots> SidebarInset { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarMenu"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarMenu.Slots>, SidebarMenu.Slots> SidebarMenu { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarMenuAction"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<SidebarMenuAction.Slots>, SidebarMenuAction.Slots> SidebarMenuAction { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarMenuBadge"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarMenuBadge.Slots>, SidebarMenuBadge.Slots> SidebarMenuBadge { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarMenuButton"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<SidebarMenuButton.Slots>, SidebarMenuButton.Slots> SidebarMenuButton { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarMenuItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarMenuItem.Slots>, SidebarMenuItem.Slots> SidebarMenuItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarMenuSub"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarMenuSub.Slots>, SidebarMenuSub.Slots> SidebarMenuSub { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarRail"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarRail.Slots>, SidebarRail.Slots> SidebarRail { get; set; }
    /// <summary>
    /// Gets or sets the classes the <see cref="RizzyUI.SidebarInput"/> adds to <see cref="RzInput"/>: its base classes
    /// are added after the input's. Each style sets its own; <see cref="SidebarInput"/> follows it.
    /// </summary>
    public virtual TvDescriptor<RzComponent<SidebarInput.Slots>, SidebarInput.Slots> SidebarInputAdditions { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarSeparator.Slots>, SidebarSeparator.Slots> SidebarSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.SidebarTrigger"/> component. </summary>
    public virtual TvDescriptor<RzComponent<SidebarTrigger.Slots>, SidebarTrigger.Slots> SidebarTrigger { get; set; }

    /// <summary>
    /// Gets or sets the styling descriptor for the SidebarGroupAction component.
    /// </summary>
    public virtual TvDescriptor<RzAsChildComponent<SidebarGroupAction.Slots>, SidebarGroupAction.Slots> SidebarGroupAction { get; set; }

    /// <summary>
    /// Gets or sets the styling descriptor for the SidebarMenuSkeleton component.
    /// </summary>
    public virtual TvDescriptor<RzComponent<SidebarMenuSkeleton.Slots>, SidebarMenuSkeleton.Slots> SidebarMenuSkeleton { get; set; }

    /// <summary>
    /// Gets or sets the styling descriptor for the SidebarMenuSubItem component.
    /// </summary>
    public virtual TvDescriptor<RzComponent<SidebarMenuSubItem.Slots>, SidebarMenuSubItem.Slots> SidebarMenuSubItem { get; set; }

    /// <summary>
    /// Gets or sets the styling descriptor for the SidebarMenuSubButton component.
    /// </summary>
    public virtual TvDescriptor<RzAsChildComponent<SidebarMenuSubButton.Slots>, SidebarMenuSubButton.Slots> SidebarMenuSubButton { get; set; }
    #endregion

    #region Theme Components

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzDarkModeToggle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzDarkModeToggle.Slots>, RzDarkModeToggle.Slots> RzDarkModeToggle { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzGetForm"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzGetForm.Slots>, RzGetForm.Slots> RzGetForm { get; set; }

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzFocusFirstInvalid"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzFocusFirstInvalid.Slots>, RzFocusFirstInvalid.Slots> RzFocusFirstInvalid { get; set; }

    #endregion

    #region Typography Components

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ItemTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ItemTitle.Slots>, ItemTitle.Slots> ItemTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzAnimatedGradientText"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzAnimatedGradientText.Slots>, RzAnimatedGradientText.Slots> RzAnimatedGradientText { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzHighlighter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzHighlighter.Slots>, RzHighlighter.Slots> RzHighlighter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzHeading"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzHeading.Slots>, RzHeading.Slots> RzHeading { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzKbd"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzKbd.Slots>, RzKbd.Slots> RzKbd { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzKbdGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzKbdGroup.Slots>, RzKbdGroup.Slots> RzKbdGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzAuroraText"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzAuroraText.Slots>, RzAuroraText.Slots> RzAuroraText { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzParagraph"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzParagraph.Slots>, RzParagraph.Slots> RzParagraph { get; set; }

    #endregion

    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCommand"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCommand.Slots>, RzCommand.Slots> RzCommand { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCommandDialog"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCommandDialog.Slots>, RzCommandDialog.Slots> RzCommandDialog { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CommandInput"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CommandInput.Slots>, CommandInput.Slots> CommandInput { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CommandList"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CommandList.Slots>, CommandList.Slots> CommandList { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CommandEmpty"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CommandEmpty.Slots>, CommandEmpty.Slots> CommandEmpty { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CommandGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CommandGroup.Slots>, CommandGroup.Slots> CommandGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CommandItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CommandItem.Slots>, CommandItem.Slots> CommandItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CommandSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CommandSeparator.Slots>, CommandSeparator.Slots> CommandSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CommandShortcut"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CommandShortcut.Slots>, CommandShortcut.Slots> CommandShortcut { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CommandItemTemplate"/> component. </summary>
	public virtual TvDescriptor<RzComponent<CommandItemTemplate.Slots>, CommandItemTemplate.Slots> CommandItemTemplate { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzToggleGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzToggleGroup.Slots>, RzToggleGroup.Slots> RzToggleGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ToggleGroupItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ToggleGroupItem.Slots>, ToggleGroupItem.Slots> ToggleGroupItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzHoverCard"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzHoverCard.Slots>, RzHoverCard.Slots> RzHoverCard { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.HoverCardTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<HoverCardTrigger.Slots>, HoverCardTrigger.Slots> HoverCardTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.HoverCardContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<HoverCardContent.Slots>, HoverCardContent.Slots> HoverCardContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzContextMenu"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzContextMenu.Slots>, RzContextMenu.Slots> RzContextMenu { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<ContextMenuTrigger.Slots>, ContextMenuTrigger.Slots> ContextMenuTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuContent.Slots>, ContextMenuContent.Slots> ContextMenuContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuItem.Slots>, ContextMenuItem.Slots> ContextMenuItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuCheckboxItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuCheckboxItem.Slots>, ContextMenuCheckboxItem.Slots> ContextMenuCheckboxItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuRadioGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuRadioGroup.Slots>, ContextMenuRadioGroup.Slots> ContextMenuRadioGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuRadioItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuRadioItem.Slots>, ContextMenuRadioItem.Slots> ContextMenuRadioItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuLabel"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuLabel.Slots>, ContextMenuLabel.Slots> ContextMenuLabel { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuSeparator"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuSeparator.Slots>, ContextMenuSeparator.Slots> ContextMenuSeparator { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuShortcut"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuShortcut.Slots>, ContextMenuShortcut.Slots> ContextMenuShortcut { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuGroup.Slots>, ContextMenuGroup.Slots> ContextMenuGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuSub"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuSub.Slots>, ContextMenuSub.Slots> ContextMenuSub { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuSubTrigger"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuSubTrigger.Slots>, ContextMenuSubTrigger.Slots> ContextMenuSubTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ContextMenuSubContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ContextMenuSubContent.Slots>, ContextMenuSubContent.Slots> ContextMenuSubContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzResizablePanelGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzResizablePanelGroup.Slots>, RzResizablePanelGroup.Slots> RzResizablePanelGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ResizablePanel"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ResizablePanel.Slots>, ResizablePanel.Slots> ResizablePanel { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.ResizableHandle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<ResizableHandle.Slots>, ResizableHandle.Slots> ResizableHandle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzMessage"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzMessage.Slots>, RzMessage.Slots> RzMessage { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MessageGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MessageGroup.Slots>, MessageGroup.Slots> MessageGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MessageAvatar"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MessageAvatar.Slots>, MessageAvatar.Slots> MessageAvatar { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MessageContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MessageContent.Slots>, MessageContent.Slots> MessageContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MessageHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MessageHeader.Slots>, MessageHeader.Slots> MessageHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MessageFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MessageFooter.Slots>, MessageFooter.Slots> MessageFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzBubble"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzBubble.Slots>, RzBubble.Slots> RzBubble { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.BubbleGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<BubbleGroup.Slots>, BubbleGroup.Slots> BubbleGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.BubbleContent"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<BubbleContent.Slots>, BubbleContent.Slots> BubbleContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.BubbleReactions"/> component. </summary>
    public virtual TvDescriptor<RzComponent<BubbleReactions.Slots>, BubbleReactions.Slots> BubbleReactions { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzMarker"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<RzMarker.Slots>, RzMarker.Slots> RzMarker { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MarkerIcon"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MarkerIcon.Slots>, MarkerIcon.Slots> MarkerIcon { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MarkerContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MarkerContent.Slots>, MarkerContent.Slots> MarkerContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzAttachment"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzAttachment.Slots>, RzAttachment.Slots> RzAttachment { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AttachmentGroup"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AttachmentGroup.Slots>, AttachmentGroup.Slots> AttachmentGroup { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AttachmentMedia"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AttachmentMedia.Slots>, AttachmentMedia.Slots> AttachmentMedia { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AttachmentContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AttachmentContent.Slots>, AttachmentContent.Slots> AttachmentContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AttachmentTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AttachmentTitle.Slots>, AttachmentTitle.Slots> AttachmentTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AttachmentDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AttachmentDescription.Slots>, AttachmentDescription.Slots> AttachmentDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AttachmentActions"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AttachmentActions.Slots>, AttachmentActions.Slots> AttachmentActions { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AttachmentAction"/> component. </summary>
    public virtual TvDescriptor<RzComponent<AttachmentAction.Slots>, AttachmentAction.Slots> AttachmentAction { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.AttachmentTrigger"/> component. </summary>
    public virtual TvDescriptor<RzAsChildComponent<AttachmentTrigger.Slots>, AttachmentTrigger.Slots> AttachmentTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzCodeBlock"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzCodeBlock.Slots>, RzCodeBlock.Slots> RzCodeBlock { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CodeBlockHeader"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CodeBlockHeader.Slots>, CodeBlockHeader.Slots> CodeBlockHeader { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CodeBlockTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CodeBlockTitle.Slots>, CodeBlockTitle.Slots> CodeBlockTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CodeBlockActions"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CodeBlockActions.Slots>, CodeBlockActions.Slots> CodeBlockActions { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CodeBlockFooter"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CodeBlockFooter.Slots>, CodeBlockFooter.Slots> CodeBlockFooter { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CodeBlockContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CodeBlockContent.Slots>, CodeBlockContent.Slots> CodeBlockContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CodeBlockLine"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CodeBlockLine.Slots>, CodeBlockLine.Slots> CodeBlockLine { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.CodeBlockCopyButton"/> component. </summary>
    public virtual TvDescriptor<RzComponent<CodeBlockCopyButton.Slots>, CodeBlockCopyButton.Slots> CodeBlockCopyButton { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzMessageScroller"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzMessageScroller.Slots>, RzMessageScroller.Slots> RzMessageScroller { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MessageScrollerViewport"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MessageScrollerViewport.Slots>, MessageScrollerViewport.Slots> MessageScrollerViewport { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MessageScrollerContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MessageScrollerContent.Slots>, MessageScrollerContent.Slots> MessageScrollerContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MessageScrollerItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MessageScrollerItem.Slots>, MessageScrollerItem.Slots> MessageScrollerItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.MessageScrollerButton"/> component. </summary>
    public virtual TvDescriptor<RzComponent<MessageScrollerButton.Slots>, MessageScrollerButton.Slots> MessageScrollerButton { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzTrace"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzTrace.Slots>, RzTrace.Slots> RzTrace { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TraceLine"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TraceLine.Slots>, TraceLine.Slots> TraceLine { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TraceIcon"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TraceIcon.Slots>, TraceIcon.Slots> TraceIcon { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TraceTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TraceTitle.Slots>, TraceTitle.Slots> TraceTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TraceDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TraceDescription.Slots>, TraceDescription.Slots> TraceDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TraceCollapsible"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TraceCollapsible.Slots>, TraceCollapsible.Slots> TraceCollapsible { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TraceCollapsibleTrigger"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TraceCollapsibleTrigger.Slots>, TraceCollapsibleTrigger.Slots> TraceCollapsibleTrigger { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.TraceCollapsibleContent"/> component. </summary>
    public virtual TvDescriptor<RzComponent<TraceCollapsibleContent.Slots>, TraceCollapsibleContent.Slots> TraceCollapsibleContent { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzQuestionnaire"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzQuestionnaire.Slots>, RzQuestionnaire.Slots> RzQuestionnaire { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireProgress"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireProgress.Slots>, QuestionnaireProgress.Slots> QuestionnaireProgress { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireItem"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireItem.Slots>, QuestionnaireItem.Slots> QuestionnaireItem { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireTitle"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireTitle.Slots>, QuestionnaireTitle.Slots> QuestionnaireTitle { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireDescription.Slots>, QuestionnaireDescription.Slots> QuestionnaireDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireChoices"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireChoices.Slots>, QuestionnaireChoices.Slots> QuestionnaireChoices { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireChoice"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireChoice.Slots>, QuestionnaireChoice.Slots> QuestionnaireChoice { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireChoiceDescription"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireChoiceDescription.Slots>, QuestionnaireChoiceDescription.Slots> QuestionnaireChoiceDescription { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireInput"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireInput.Slots>, QuestionnaireInput.Slots> QuestionnaireInput { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireError"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireError.Slots>, QuestionnaireError.Slots> QuestionnaireError { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireActions"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireActions.Slots>, QuestionnaireActions.Slots> QuestionnaireActions { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnairePrevious"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnairePrevious.Slots>, QuestionnairePrevious.Slots> QuestionnairePrevious { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireSkip"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireSkip.Slots>, QuestionnaireSkip.Slots> QuestionnaireSkip { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireNext"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireNext.Slots>, QuestionnaireNext.Slots> QuestionnaireNext { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.QuestionnaireSubmit"/> component. </summary>
    public virtual TvDescriptor<RzComponent<QuestionnaireSubmit.Slots>, QuestionnaireSubmit.Slots> QuestionnaireSubmit { get; set; }
    /// <summary> Gets or sets the style definitions for the <see cref="RizzyUI.RzThemeScope"/> component. </summary>
    public virtual TvDescriptor<RzComponent<RzThemeScope.Slots>, RzThemeScope.Slots> RzThemeScope { get; set; }
}
