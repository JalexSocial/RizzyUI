using System.Reflection;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Style definitions that a theme derives from another of its own, such as <see cref="RzInputText"/> from
/// <see cref="RzInput"/>. Until one is set, it follows the definition it derives from, so a theme style that changes
/// <see cref="RzInput"/> also changes text, number and sidebar inputs.
/// </summary>
public partial class RzTheme
{
    private readonly DerivedStyle<RizzyUI.RzInputText.Slots> _rzInputText = new((input, _) => RizzyUI.RzInputText.FromInput(input));
    private readonly DerivedStyle<RzInputNumberSlots> _rzInputNumber = new((input, _) => RzInputNumberStyles.FromInput(input));
    private readonly DerivedStyle<RizzyUI.SidebarInput.Slots> _sidebarInput = new((input, additions) =>
        RizzyUI.SidebarInput.FromInput(input, (TvDescriptor<RzComponent<SidebarInput.Slots>, SidebarInput.Slots>?)additions));

    /// <summary>
    /// Gets or sets the style definitions for the <see cref="RizzyUI.RzInputText"/> component. Until set, it is
    /// <see cref="RzInput"/>, so it changes with it.
    /// </summary>
    [DerivedStyle]
    public virtual TvDescriptor<RzComponent<RzInputText.Slots>, RzInputText.Slots> RzInputText
    {
        get => _rzInputText.Get(RzInput);
        set => _rzInputText.Explicit = value;
    }

    /// <summary>
    /// Gets or sets the style definitions for the <see cref="RizzyUI.RzInputNumber{TValue}"/> component. Until set,
    /// it is <see cref="RzInput"/>, so it changes with it.
    /// </summary>
    [DerivedStyle]
    public virtual TvDescriptor<RzComponent<RzInputNumberSlots>, RzInputNumberSlots> RzInputNumber
    {
        get => _rzInputNumber.Get(RzInput);
        set => _rzInputNumber.Explicit = value;
    }

    /// <summary>
    /// Gets or sets the styling descriptor for the <see cref="RizzyUI.SidebarInput"/> component. Until set, it is
    /// <see cref="RzInput"/> with <see cref="SidebarInputAdditions"/>, so it changes with either.
    /// </summary>
    [DerivedStyle]
    public virtual TvDescriptor<RzComponent<SidebarInput.Slots>, SidebarInput.Slots> SidebarInput
    {
        get => _sidebarInput.Get(RzInput, SidebarInputAdditions);
        set => _sidebarInput.Explicit = value;
    }

    // Copies whether each derived definition was set, rather than its current value, so a copy keeps following
    // the definition it derives from.
    private void CopyDerivedStyles(RzTheme source)
    {
        _rzInputText.Explicit = source._rzInputText.Explicit;
        _rzInputNumber.Explicit = source._rzInputNumber.Explicit;
        _sidebarInput.Explicit = source._sidebarInput.Explicit;
    }

    [AttributeUsage(AttributeTargets.Property)]
    private sealed class DerivedStyleAttribute : Attribute;

    private static bool IsDerivedStyle(PropertyInfo property) => property.IsDefined(typeof(DerivedStyleAttribute));

    private sealed class DerivedStyle<TSlots>(Func<ITvDescriptor, ITvDescriptor?, TvDescriptor<RzComponent<TSlots>, TSlots>> derive)
        where TSlots : class, ISlots, new()
    {
        // One reference, so a reader never sees a value paired with another parent.
        private sealed record Cache(ITvDescriptor Parent, ITvDescriptor? Layer, TvDescriptor<RzComponent<TSlots>, TSlots> Value);

        private Cache? _cache;

        public TvDescriptor<RzComponent<TSlots>, TSlots>? Explicit { get; set; }

        public TvDescriptor<RzComponent<TSlots>, TSlots> Get(ITvDescriptor parent, ITvDescriptor? layer = null)
        {
            if (Explicit is not null)
            {
                return Explicit;
            }

            var cache = _cache;
            if (cache is null || !ReferenceEquals(cache.Parent, parent) || !ReferenceEquals(cache.Layer, layer))
            {
                cache = new Cache(parent, layer, derive(parent, layer));
                _cache = cache;
            }

            return cache.Value;
        }
    }
}
