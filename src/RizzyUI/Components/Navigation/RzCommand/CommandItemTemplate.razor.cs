using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines a client-side template for rendering data-bound items in an <see cref="RzCommand"/> component.
/// The content is rendered by Alpine.js for each item from a data source.
/// </summary>
public partial class CommandItemTemplate : RzComponent<CommandItemTemplate.Slots>
{
    /// <summary>
    /// Gets or sets the containing <see cref="RzCommand"/> component.
    /// </summary>
    [CascadingParameter]
    protected RzCommand? ParentCommand { get; set; }

    /// <summary>
    /// Gets or sets the render fragment that defines the template for each item.
    /// The template can use Alpine directives to bind to an `item` object in the scope (e.g., x-text="item.name").
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <inheritdoc />
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentCommand == null)
            throw new InvalidOperationException($"{nameof(CommandItemTemplate)} must be used within an {nameof(RzCommand)}.");

        // The template element's id is the one RzCommand renders as data-template-id.
        Id = ParentCommand.DataItemTemplateId;
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.CommandItemTemplate;

    /// <summary>
    /// Defines the slots for styling the CommandItemTemplate.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the item's root element.
        /// </summary>
        [Slot("command-item")]
        public string? Base { get; set; }
    }
}