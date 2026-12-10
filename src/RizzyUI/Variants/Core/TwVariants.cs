// Derived from TailwindVariants.NET (https://github.com/Denny09310/tailwind-variants-dotnet), MIT License.
// See THIRD-PARTY-NOTICES.md at the repository root.

using System.Linq.Expressions;
using System.Text;

using Microsoft.Extensions.Logging;

using RizzyUI.Variants.Models;

using static RizzyUI.Variants.TvHelpers;

using Tw = TailwindMerge.TwMerge;

namespace RizzyUI.Variants;

/// <summary>
/// Core function factory that builds a Tailwind-variants-like function.
/// </summary>
public class TwVariants(ILoggerFactory factory, Tw merge)
{
    /// <summary>
    /// Creates a slot map containing the final computed CSS class strings for each slot, based on the provided owner and options.
    /// </summary>
    /// <typeparam name="TOwner">The type that owns the slots and variants.</typeparam>
    /// <typeparam name="TSlots">The type representing the slots, which must implement <see cref="ISlots"/>.</typeparam>
    /// <param name="owner">The instance providing slot and variant values.</param>
    /// <param name="descriptor">The configuration options for base slots, variants, and compound variants.</param>
    /// <returns>
    /// A <see cref="SlotsMap{TSlots}"/> mapping slot names to their final computed CSS class strings.
    /// </returns>
    /// <remarks>
    /// The returned function is safe to call multiple times; per-call overrides do not mutate precomputed definitions.
    /// </remarks>
    public SlotsMap<TSlots> Invoke<TOwner, TSlots>(TOwner owner, TvDescriptor<TOwner, TSlots> descriptor)
        where TSlots : ISlots, new()
        where TOwner : ISlottable<TSlots>
    {
        var generic = (ITvDescriptor)descriptor;

        // 1. Start with base slots
        var builders = generic.Slots.ToDictionary(
            kv => kv.Key,
            kv => new StringBuilder(kv.Value));

        // Variants inherited from a descriptor whose base slot has another name add to it by that name.
        var aliases = generic.BaseSlotAliases;
        Action<string, string> add = aliases.Count == 0
            ? (slot, value) => AddClass<TSlots>(builders, slot, value)
            : (slot, value) => AddClass<TSlots>(builders, aliases.Contains(slot) ? generic.BaseSlot : slot, value);

        // 3. Apply variants
        ApplyVariants<TOwner, TSlots>(owner, generic.Variants, add, factory);

        // 4. Apply compound variants
        ApplyCompoundVariants<TOwner, TSlots>(owner, generic.CompoundVariants, add, factory);

        // 5. Apply the descriptor's overrides, which replace classes the variants added
        foreach (var (slot, classes) in generic.Overrides)
        {
            AddClass<TSlots>(builders, slot, classes);
        }

        // 6. Apply per-instance slot overrides (Classes property)
        ApplySlotsOverrides<TOwner, TSlots>(owner, builders);

        // 7. Apply 'class' attribute overrides
        ApplyClassOverride<TOwner, TSlots>(owner, builders);

        // 8. Build final map
        // Build the final map by trimming any leading or trailing whitespace prior to merging.
        return builders.ToDictionary(
            kv => kv.Key,
            kv => merge.Merge(kv.Value.ToString().Trim()));
    }

    #region Helpers

    private static void AddClass<TSlots>(
        Dictionary<string, StringBuilder> builders, Expression<SlotAccessor<TSlots>> accessor, string classes)
        where TSlots : ISlots, new()
    {
        var name = GetSlot(accessor);
        AddClass<TSlots>(builders, name, classes);
    }

    private static void AddClass<TSlots>(
        Dictionary<string, StringBuilder> builders, string slot, string classes)
        where TSlots : ISlots, new()
    {
        if (string.IsNullOrWhiteSpace(classes)) return;

        classes = classes.Trim();

        if (!builders.TryGetValue(slot, out var builder))
        {
            builder = new StringBuilder();
            builders[slot] = builder;
        }

        if (builder.Length > 0)
        {
            builder.Append(' ');
        }

        builder.Append(classes);
    }

    private static void ApplyClassOverride<TOwner, TSlots>(TOwner owner, Dictionary<string, StringBuilder> builders)
        where TOwner : ISlottable<TSlots>
        where TSlots : ISlots, new()
    {
        if (!string.IsNullOrEmpty(owner.Class))
        {
            AddClass<TSlots>(builders, s => s.Base, owner.Class);
        }
    }

    private static void ApplyCompoundVariants<TOwner, TSlots>(
        TOwner owner, IReadOnlyCollection<ICompiledCompoundVariant>? compounds, Action<string, string> add, ILoggerFactory factory)
        where TSlots : ISlots, new()
        where TOwner : ISlottable<TSlots>
    {
        if (compounds is null)
        {
            return;
        }

        foreach (var cv in compounds)
        {
            cv.Apply(owner, add, factory);
        }
    }

    private static void ApplySlotsOverrides<TOwner, TSlots>(
            TOwner owner, Dictionary<string, StringBuilder> builders)
        where TOwner : ISlottable<TSlots>
        where TSlots : ISlots, new()
    {
        if (owner.Classes is null)
        {
            return;
        }

        foreach (var (slot, value) in owner.Classes.EnumerateOverrides())
        {
            // Delegate actual concatenation to AddClass to ensure consistent spacing logic.
            AddClass<TSlots>(builders, slot, value);
        }
    }

    private static void ApplyVariants<TOwner, TSlots>(
        TOwner owner, IReadOnlyCollection<ICompiledVariant>? variants, Action<string, string> add, ILoggerFactory factory)
        where TSlots : ISlots, new()
        where TOwner : ISlottable<TSlots>
    {
        if (variants is null)
        {
            return;
        }

        foreach (var variant in variants)
        {
            variant.Apply(owner, add, factory);
        }
    }

    #endregion Helpers
}
