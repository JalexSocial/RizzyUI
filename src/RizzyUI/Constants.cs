
namespace RizzyUI;

/// <summary>
/// Contains constant values used throughout the RizzyUI library.
/// </summary>
public static class Constants
{
    /// <summary>
    /// Package name used for content resolution.
    /// </summary>
    public const string PackageName = "RizzyUI";

    /// <summary>
    /// Conventional name for RizzyLocalization override resource files provided by the consuming application.
    /// </summary>
    public const string RizzyLocalizationResourceName = "RizzyLocalization";

    /// <summary>
    /// Resolves path to internal package assets.
    /// </summary>
    /// <param name="path">The relative path within the package's wwwroot.</param>
    /// <returns>A URL path suitable for referencing package content (e.g., /_content/RizzyUI/js/rizzyui.js).</returns>
    public static string ContentUrl(string path)
    {
        path = path.TrimStart('/');
        return $"/_content/{PackageName}/{path}";
    }

    /// <summary>
    /// Contains constant definitions for custom JavaScript event names dispatched or listened to by RizzyUI components.
    /// </summary>
    public static class Events
    {
        /// <summary>Fired by RizzyUI immediately before Alpine initializes.</summary>
        public const string Initialize = "rz:init";

        /// <summary>
        /// The default event name for closing dialogs. Without a detail it closes every open dialog;
        /// with <c>{ "id": "..." }</c> only the dialog with that id (decision D-29).
        /// </summary>
        public const string DialogClose = "rz:dialog-close";

        /// <summary>
        /// The default event name for closing sheets. Without a detail it closes every open sheet;
        /// with <c>{ "id": "..." }</c> only the sheet with that id (decision D-29).
        /// </summary>
        public const string SheetClose = "rz:sheet-close";

        // CAC-015: these five values are the events RzDialog and RzAlertDialog actually raise
        // (rzModal.js). Before 1.0 they read "rz:dialog-*", which no component raised, so a listener
        // bound through them never ran. Constant values are compiled into the caller: rebuild code
        // that uses them to pick up the corrected names.

        /// <summary>
        /// Raised on the dialog root when a dialog has started. Bubbles; not cancelable. Detail:
        /// <c>{ modalId, bodyId, footerId }</c>.
        /// </summary>
        public const string DialogInitialized = "rz:modal-initialized";

        /// <summary>
        /// Raised on the dialog root before a dialog opens. Bubbles; cancel it
        /// (<c>preventDefault()</c>) to keep the dialog closed. Detail: <c>{ modalId, originalEvent }</c>
        /// (<c>originalEvent</c> is a browser object, not serializable).
        /// </summary>
        public const string DialogBeforeOpen = "rz:modal-before-open";

        /// <summary>Raised on the dialog root after a dialog opened. Bubbles. Detail: <c>{ modalId }</c>.</summary>
        public const string DialogAfterOpen = "rz:modal-after-open";

        /// <summary>
        /// Raised on the dialog root before a dialog closes. Bubbles; cancel it to keep the dialog
        /// open. Detail: <c>{ modalId, reason }</c>.
        /// </summary>
        public const string DialogBeforeClose = "rz:modal-before-close";

        /// <summary>Raised on the dialog root after a dialog closed. Bubbles. Detail: <c>{ modalId }</c>.</summary>
        public const string DialogAfterClose = "rz:modal-after-close";

        /// <summary>Fired after color changes.</summary>
        public const string ColorPickerOnChange = "rz:colorpicker:onchange";

        /// <summary>Fired when any OTP input slot value is modified.</summary>
        public const string InputOTPOnInput = "rz:inputotp:oninput";

        /// <summary>Fired when OTP input changes and all slots are filled.</summary>
        public const string InputOTPOnChange = "rz:inputotp:onchange";

        /// <summary>Fired when clipboard copy succeeds.</summary>
        public const string Copy = "rz:copy";

        /// <summary>Fired when clipboard copy fails.</summary>
        public const string CopyFailed = "rz:copy-failed";

        /// <summary>Listened to by the toast runtime as a show request.</summary>
        public const string Toast = "rz:toast";

        /// <summary>Listened to by the toast runtime as an explicit show request.</summary>
        public const string ToastShow = "rz:toast:show";

        /// <summary>Listened to by the toast runtime as an update request.</summary>
        public const string ToastUpdate = "rz:toast:update";

        /// <summary>Listened to by the toast runtime as a dismiss request.</summary>
        public const string ToastDismiss = "rz:toast:dismiss";

        /// <summary>Listened to by the toast runtime as a clear request.</summary>
        public const string ToastClear = "rz:toast:clear";

        /// <summary>Listened to by the toast runtime as an ordered command batch.</summary>
        public const string ToastBatch = "rz:toast:batch";
    }

    /// <summary>
    /// Events specific to the RzCalendar component.
    /// Standardized to kebab-case for consistency with DOM event patterns.
    /// </summary>
    public static class CalendarEvents
    {
        /// <summary>Fired when the calendar initializes.</summary>
        public const string Init = "rz:calendar:init";

        /// <summary>Fired when the calendar is destroyed.</summary>
        public const string Destroy = "rz:calendar:destroy";

        /// <summary>Fired when a day is clicked (maps to VCP onClickDate).</summary>
        public const string ClickDay = "rz:calendar:click-day";

        /// <summary>Fired when a week number is clicked (maps to VCP onClickWeekNumber).</summary>
        public const string ClickWeekNumber = "rz:calendar:click-week-number";

        /// <summary>Fired when a month is clicked in the header (maps to VCP onClickMonth).</summary>
        public const string ClickMonth = "rz:calendar:click-month";

        /// <summary>Fired when a year is clicked in the header (maps to VCP onClickYear).</summary>
        public const string ClickYear = "rz:calendar:click-year";

        /// <summary>Fired when navigation arrows are clicked (maps to VCP onClickArrow).</summary>
        public const string ClickArrow = "rz:calendar:click-arrow";

        /// <summary>Fired when time is changed (maps to VCP onChangeTime).</summary>
        public const string ChangeTime = "rz:calendar:change-time";

        /// <summary>Not raised by RzCalendar. Listen for <see cref="ClickArrow"/>, <see cref="ClickMonth"/> or <see cref="ClickYear"/> instead.</summary>
        [Obsolete("RzCalendar never raises rz:calendar:change-view (CAC-015). Listen for ClickArrow, ClickMonth or ClickYear instead.")]
        public const string ChangeView = "rz:calendar:change-view";

        /// <summary>Not raised by RzCalendar. Listen for <see cref="ClickDay"/>, or for <c>change</c> on an RzCalendarProvider.</summary>
        [Obsolete("RzCalendar never raises rz:calendar:select-date (CAC-015). Listen for ClickDay, or for change on an RzCalendarProvider.")]
        public const string SelectDate = "rz:calendar:select-date";

        /// <summary>
        /// Fired by the RzCalendarProvider when a range selection is completed (both start and end dates are set).
        /// This event bubbles and is composed, making it suitable for closing popovers.
        /// </summary>
        public const string RangeComplete = "rz:calendar:range-complete";
    }
}