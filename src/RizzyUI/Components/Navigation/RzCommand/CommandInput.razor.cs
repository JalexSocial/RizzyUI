
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The input field for the command menu, responsible for capturing user search queries.
/// </summary>
public partial class CommandInput : RzComponent<CommandInput.Slots>
{
    /// <inheritdoc />
    protected internal override bool AcceptsXModel => true;

    /// <summary>
    /// Gets the parent <see cref="RzCommand"/> component.
    /// </summary>
    [CascadingParameter]
    protected RzCommand? ParentCommand { get; set; }

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentCommand == null)
            throw new InvalidOperationException($"{nameof(CommandInput)} must be used within an {nameof(RzCommand)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.CommandInput;

    /// <summary>
    /// Defines the slots available for styling in the CommandInput component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the input wrapper.
        /// </summary>
        [Slot("command-input-wrapper")]
        public string? Base { get; set; }

        /// <summary>
        /// Gets or sets the CSS classes for the input group that frames the icon and the input.
        /// </summary>
        [Slot("input-group")]
        public string? Group { get; set; }

        /// <summary>
        /// Gets or sets the CSS classes for the addon that holds the search icon.
        /// </summary>
        [Slot("input-group-addon")]
        public string? Addon { get; set; }

        /// <summary>
        /// Gets or sets the CSS classes for the search icon.
        /// </summary>
        [Slot("icon")]
        public string? Icon { get; set; }
        /// <summary>
        /// The slot for the native input element.
        /// </summary>
        [Slot("input")]
        public string? Input { get; set; }
    }
}