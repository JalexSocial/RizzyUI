using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Represents one visual OTP character slot tied to the parent native input value.
/// </summary>
public partial class InputOTPSlot : RzComponent<InputOTPSlot.Slots>
{
    /// <summary>
    /// Gets or sets the zero-based slot index.
    /// </summary>
    [Parameter, EditorRequired]
    public required int Index { get; set; }

    [CascadingParameter]
    private RzInputOTP? ParentInputOTP { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.InputOTPSlot;

    // The caret starts hidden; rzInputOTP shows it on the active slot.
    private string CaretWrapperClass => string.Join(' ', SlotClasses.GetCaretWrapper(), "hidden");

    private string GetSlotClasses() => string.IsNullOrWhiteSpace(Class) ? (SlotClasses.GetBase() ?? string.Empty) : $"{SlotClasses.GetBase()} {Class}";

    /// <summary>
    /// Defines style slots for <see cref="InputOTPSlot"/>.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets classes for the slot wrapper.
        /// </summary>
        [Slot("input-otp-slot")]
        public string? Base { get; set; }

        /// <summary>
        /// Gets or sets classes for the character text node.
        /// </summary>
        [Slot("character")]
        public string? Character { get; set; }

        /// <summary>
        /// Gets or sets classes for the fake caret wrapper.
        /// </summary>
        [Slot("caret-wrapper")]
        public string? CaretWrapper { get; set; }

        /// <summary>
        /// Gets or sets classes for the fake caret.
        /// </summary>
        [Slot("caret")]
        public string? Caret { get; set; }
    }
}
