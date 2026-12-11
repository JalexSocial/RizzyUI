
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Options;
using Rizzy.Utility;
using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A calendar component for selecting dates, ranges, and times.
/// Replicates shadcn/ui visual style while using Vanilla Calendar Pro for client-side logic.
/// </summary>
/// <remarks>
/// This component is designed for Server-Side Rendering (SSR). It initializes the calendar
/// with the provided parameters but does not support interactive Blazor EventCallbacks
/// (e.g., ValueChanged) as there is no active SignalR circuit to handle them.
/// Interaction should be handled via client-side events or form submissions.
/// </remarks>
public partial class RzCalendar : RzComponent<RzCalendar.Slots>
{
    private string _serializedConfig = "{}";
    private string _assets = "[]";

    /// <summary>
    /// Gets the unique DOM ID for the calendar instance.
    /// </summary>
    protected string CalendarId => $"{Id}-calendar";

    /// <summary>
    /// Gets the unique ID for the configuration script tag.
    /// </summary>
    protected string ConfigScriptId => $"{Id}-config";

    /// <summary>
    /// Gets or sets the date selection mode (Single, Multiple, Range).
    /// Defaults to <see cref="SelectionDatesMode.Single"/>.
    /// </summary>
    [Parameter] public SelectionDatesMode Mode { get; set; } = SelectionDatesMode.Single;

    /// <summary>
    /// Gets or sets the initially selected date when <see cref="Mode"/> is Single.
    /// </summary>
    [Parameter] public DateOnly? Value { get; set; }

    /// <summary>
    /// Gets or sets the initially selected dates when <see cref="Mode"/> is Multiple.
    /// </summary>
    [Parameter] public List<DateOnly>? Values { get; set; }

    /// <summary>
    /// Gets or sets the initially selected date range when <see cref="Mode"/> is MultipleRanged.
    /// </summary>
    [Parameter] public CalendarDateRange? Range { get; set; }

    /// <summary>
    /// Gets or sets whether to display days from the previous and next months in the current view.
    /// </summary>
    [Parameter] public bool? ShowOutsideDays { get; set; }

    /// <summary>
    /// Gets or sets the minimum selectable date. Dates before this will be disabled.
    /// </summary>
    [Parameter] public DateOnly? MinDate { get; set; }

    /// <summary>
    /// Gets or sets the maximum selectable date. Dates after this will be disabled.
    /// </summary>
    [Parameter] public DateOnly? MaxDate { get; set; }

    /// <summary>
    /// Gets or sets the type of calendar view (Default, Multiple, Month, Year).
    /// </summary>
    [Parameter] public CalendarType Type { get; set; } = CalendarType.Default;

    /// <summary>
    /// Gets or sets how the header shows the month and year: as labels (the default), or as dropdown lists to jump to
    /// another month or year, as in shadcn/ui's calendar with <c>captionLayout="dropdown"</c>. A calendar showing several
    /// months gets dropdowns in each month's header (month and year pickers keep their labels); the year list covers <see cref="MinDate"/> to <see cref="MaxDate"/>, or 100 years
    /// either side of the current year where those are not set.
    /// </summary>
    [Parameter] public CalendarCaptionLayout CaptionLayout { get; set; } = CalendarCaptionLayout.Label;

    /// <summary>
    /// Gets or sets advanced configuration options for Vanilla Calendar Pro.
    /// These options allow fine-grained control over behavior and appearance.
    /// </summary>
    [Parameter] public VanillaCalendarOptions? Options { get; set; }

    /// <summary>
    /// Gets or sets the keys for assets to load. Defaults to VanillaCalendarPro and its CSS.
    /// </summary>
    [Parameter] public string[] ComponentAssetKeys { get; set; } = ["VanillaCalendarPro", "VanillaCalendarCss"];

    /// <summary>
    /// Gets or sets the accessible label for the calendar container.
    /// If not provided, a default localized label is used.
    /// </summary>
    [Parameter] public string? AriaLabel { get; set; }

    /// <summary>The <see cref="AriaLabel"/> parameter, or its localized default.</summary>
    protected string EffectiveAriaLabel => AriaLabel ?? Localizer["RzCalendar.DefaultAriaLabel"];

    /// <summary>The request culture's name, or "en" for the invariant culture.</summary>
    private static string CurrentLocale => string.IsNullOrEmpty(CultureInfo.CurrentCulture.Name) ? "en" : CultureInfo.CurrentCulture.Name;

    /// <inheritdoc/>
    protected override void OnParametersSet()
    {
        base.OnParametersSet();

        var config = new VanillaCalendarOptions
        {
            Type = Type,
            InputMode = false,
            SelectionDatesMode = SelectionDatesMode.Single,
            DisplayDatesOutside = true,
            // FORCE light theme mode to prevent VCP from using its own OS detection.
            // Our CSS variables will handle the actual light/dark switching because 
            // RizzyUI themes update CSS variables on the :root/.dark element.
            SelectedTheme = "light",
            ThemeAttrDetect = "",
            // SF-073: month and weekday names follow the request culture unless Options.Locale is set.
            Locale = CurrentLocale
        };

        if (Options != null)
        {
            if (Options.Type != CalendarType.Default) config = config with { Type = Options.Type };
            if (Options.SelectionDatesMode != SelectionDatesMode.Single) config = config with { SelectionDatesMode = Options.SelectionDatesMode };
            if (Options.DisplayMonthsCount > 1) config = config with { DisplayMonthsCount = Options.DisplayMonthsCount };
            if (Options.FirstWeekday != DayOfWeek.Sunday) config = config with { FirstWeekday = Options.FirstWeekday };
            if (!string.IsNullOrEmpty(Options.Locale)) config = config with { Locale = Options.Locale };
            if (Options.DisableWeekdays != null) config = config with { DisableWeekdays = Options.DisableWeekdays };
            if (Options.EnableWeekNumbers) config = config with { EnableWeekNumbers = Options.EnableWeekNumbers };
            if (!string.IsNullOrEmpty(Options.SelectedTheme)) config = config with { SelectedTheme = Options.SelectedTheme };
            if (!string.IsNullOrEmpty(Options.ThemeAttrDetect)) config = config with { ThemeAttrDetect = Options.ThemeAttrDetect };
        }

        // Auto-correct Type if DisplayMonthsCount > 1 and Type is not already Multiple.
        // This prevents the JS error: "For the «multiple» calendar type, the «displayMonthsCount» parameter can have a value from 2 to 12..."
        if (config.DisplayMonthsCount > 1 && config.Type != CalendarType.Multiple)
        {
            config = config with { Type = CalendarType.Multiple };
        }

        config = config with { SelectionDatesMode = Mode };

        if (ShowOutsideDays.HasValue)
            config = config with { DisplayDatesOutside = ShowOutsideDays.Value };

        if (MinDate.HasValue)
            config = config with { DateMin = MinDate.Value };

        if (MaxDate.HasValue)
            config = config with { DateMax = MaxDate.Value };

        var selectedDates = new List<DateOnly>();
        if (Mode == SelectionDatesMode.Single && Value.HasValue)
        {
            selectedDates.Add(Value.Value);
        }
        else if (Mode == SelectionDatesMode.Multiple && Values != null)
        {
            selectedDates.AddRange(Values);
        }
        else if (Mode == SelectionDatesMode.MultipleRanged && Range != null)
        {
            selectedDates.Add(DateOnly.FromDateTime(Range.From));
            if (Range.To.HasValue)
            {
                var end = DateOnly.FromDateTime(Range.To.Value);
                selectedDates.Add(end);
            }
        }

        if (selectedDates.Count > 0)
        {
            config = config with { SelectedDates = selectedDates };
        }

        if (config.Type == CalendarType.Multiple)
        {
            if (config.DisplayMonthsCount < 2 && Options?.DisplayMonthsCount == null)
                config = config with { DisplayMonthsCount = 2 };
        }

        config.Validate();

        // Map Styling to VCP CSSClasses using the SlotClasses
        // These keys match the VCP `styles.ts` source exactly
        var cssClasses = new Dictionary<string, string?>
        {
            { "calendar", SlotClasses.GetRoot() },
            { "header", SlotClasses.GetHeader() },
            { "headerContent", SlotClasses.GetHeaderContent() },
            { "month", SlotClasses.GetMonth() },
            { "year", SlotClasses.GetYear() },
            { "arrowPrev", SlotClasses.GetArrowPrev() },
            { "arrowNext", SlotClasses.GetArrowNext() },
            { "grid", SlotClasses.GetGrid() },
            { "week", SlotClasses.GetWeekdays() },
            { "weekDay", SlotClasses.GetWeekday() },
            { "dates", SlotClasses.GetDates() }, // Renamed from Days to Dates to match VCP
            { "date", SlotClasses.GetDayCell() },
            { "dateBtn", SlotClasses.GetDayButton() },

            { "months", SlotClasses.GetMonths() },
            { "monthsMonth", SlotClasses.GetMonthsMonth() },
            { "years", SlotClasses.GetYears() },
            { "yearsYear", SlotClasses.GetYearsYear() },
            
            // Time Picker
            { "time", SlotClasses.GetTime() },
            { "timeContent", SlotClasses.GetTimeContent() },
            { "timeHour", SlotClasses.GetTimeHour() },
            { "timeMinute", SlotClasses.GetTimeMinute() },
            { "timeKeeping", SlotClasses.GetTimeKeeping() },
            { "timeRanges", SlotClasses.GetTimeRanges() },
            { "timeRange", SlotClasses.GetTimeRange() }
        };

        var cleanCssClasses = cssClasses.Where(kv => !string.IsNullOrEmpty(kv.Value))
                                        .ToDictionary(kv => kv.Key, kv => kv.Value);

        var configWrapper = new
        {
            options = config,
            styles = cleanCssClasses, // Renamed from cssClasses to styles to match VCP config structure
            caption = CaptionConfig(config)
        };

        _serializedConfig = JsonSerializer.Serialize(configWrapper, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
        });

        _assets = SerializeAssetUrls(ComponentAssetKeys);
    }

    // The dropdown caption rzCalendar builds into the header, or null for the library's own month and year labels.
    private object? CaptionConfig(VanillaCalendarOptions config)
    {
        if (CaptionLayout == CalendarCaptionLayout.Label || config.Type is not (CalendarType.Default or CalendarType.Multiple))
            return null;

        return new
        {
            layout = CaptionLayout switch
            {
                CalendarCaptionLayout.DropdownMonths => "dropdown-months",
                CalendarCaptionLayout.DropdownYears => "dropdown-years",
                _ => "dropdown"
            },
            monthLabel = Localizer["RzCalendar.ChooseMonth"].Value,
            yearLabel = Localizer["RzCalendar.ChooseYear"].Value,
            styles = new
            {
                dropdowns = SlotClasses.GetDropdowns(),
                dropdownRoot = SlotClasses.GetDropdownRoot(),
                dropdown = SlotClasses.GetDropdown(),
                captionLabel = SlotClasses.GetCaptionLabel()
            }
        };
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzCalendar;

    /// <summary>
    /// Defines the slots available for styling in the RzCalendar component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary> The base slot for the component's root element. </summary>
        [Slot("calendar")]
        public string? Base { get; set; }

        /// <summary> The slot for the container wrapping the calendar logic. </summary>
        [Slot("calendar-container")]
        public string? CalendarContainer { get; set; }

        // --- VCP Mapped Slots ---

        /// <summary> The slot for the root calendar element (mapped to VCP 'calendar'). </summary>
        [Slot("root")]
        public string? Root { get; set; }

        /// <summary> The slot for the calendar header (mapped to VCP 'header'). </summary>
        [Slot("header")]
        public string? Header { get; set; }

        /// <summary> The slot for the header content (mapped to VCP 'headerContent'). </summary>
        [Slot("header-content")]
        public string? HeaderContent { get; set; }

        /// <summary> The slot for the month label (mapped to VCP 'month'). </summary>
        [Slot("month")]
        public string? Month { get; set; }

        /// <summary> The slot for the year label (mapped to VCP 'year'). </summary>
        [Slot("year")]
        public string? Year { get; set; }

        /// <summary> The slot for the previous arrow button (mapped to VCP 'arrowPrev'). </summary>
        [Slot("arrow-prev")]
        public string? ArrowPrev { get; set; }

        /// <summary> The slot for the next arrow button (mapped to VCP 'arrowNext'). </summary>
        [Slot("arrow-next")]
        public string? ArrowNext { get; set; }

        /// <summary> The slot for the main grid container (mapped to VCP 'grid'). </summary>
        [Slot("grid")]
        public string? Grid { get; set; }

        /// <summary> The slot for the weekdays row (mapped to VCP 'weekdays'). </summary>
        [Slot("weekdays")]
        public string? Weekdays { get; set; }

        /// <summary> The slot for an individual weekday cell (mapped to VCP 'weekday'). </summary>
        [Slot("weekday")]
        public string? Weekday { get; set; }

        /// <summary> The slot for the days container (mapped to VCP 'dates'). </summary>
        [Slot("dates")]
        public string? Dates { get; set; }

        /// <summary> The slot for a day cell wrapper (mapped to VCP 'date'). </summary>
        [Slot("day-cell")]
        public string? DayCell { get; set; }

        /// <summary> The slot for the day button (mapped to VCP 'dateBtn'). </summary>
        [Slot("day-button")]
        public string? DayButton { get; set; }

        /// <summary> The slot for the months selection grid (mapped to VCP 'months'). </summary>
        [Slot("months")]
        public string? Months { get; set; }

        /// <summary> The slot for an individual month item (mapped to VCP 'monthsMonth'). </summary>
        [Slot("months-month")]
        public string? MonthsMonth { get; set; }

        /// <summary> The slot for the years selection grid (mapped to VCP 'years'). </summary>
        [Slot("years")]
        public string? Years { get; set; }

        /// <summary> The slot for an individual year item (mapped to VCP 'yearsYear'). </summary>
        [Slot("years-year")]
        public string? YearsYear { get; set; }

        // --- Dropdown caption (CaptionLayout) ---

        /// <summary>
        /// The row in the header that holds the month and year dropdowns.
        /// </summary>
        [Slot("dropdowns")]
        public string? Dropdowns { get; set; }

        /// <summary>
        /// The frame of one dropdown: its visible label, with the native list laid over it.
        /// </summary>
        [Slot("dropdown-root")]
        public string? DropdownRoot { get; set; }

        /// <summary>
        /// The native list, transparent over its label so the platform's own picker opens.
        /// </summary>
        [Slot("dropdown")]
        public string? Dropdown { get; set; }

        /// <summary>
        /// The label a dropdown shows: the month or year and a chevron.
        /// </summary>
        [Slot("caption-label")]
        public string? CaptionLabel { get; set; }

        // --- Time Picker ---

        /// <summary> The slot for the time picker container (mapped to VCP 'time'). </summary>
        [Slot("time")]
        public string? Time { get; set; }

        /// <summary> The slot for the time content wrapper (mapped to VCP 'timeContent'). </summary>
        [Slot("time-content")]
        public string? TimeContent { get; set; }

        /// <summary> The slot for the hour input (mapped to VCP 'timeHour'). </summary>
        [Slot("time-hour")]
        public string? TimeHour { get; set; }

        /// <summary> The slot for the minute input (mapped to VCP 'timeMinute'). </summary>
        [Slot("time-minute")]
        public string? TimeMinute { get; set; }

        /// <summary> The slot for the AM/PM toggle (mapped to VCP 'timeKeeping'). </summary>
        [Slot("time-keeping")]
        public string? TimeKeeping { get; set; }

        /// <summary> The slot for the time ranges slider container (mapped to VCP 'timeRanges'). </summary>
        [Slot("time-ranges")]
        public string? TimeRanges { get; set; }

        /// <summary> The slot for an individual time range slider (mapped to VCP 'timeRange'). </summary>
        [Slot("time-range")]
        public string? TimeRange { get; set; }
    }
}