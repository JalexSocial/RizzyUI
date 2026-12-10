// Derived from TailwindVariants.NET (https://github.com/Denny09310/tailwind-variants-dotnet), MIT License.
// See THIRD-PARTY-NOTICES.md at the repository root.

using System.Collections;

namespace RizzyUI.Variants;

/// <summary>
/// Collection of compound variants.
/// </summary>
public class CompoundVariantCollection<TOwner, TSlots> : IEnumerable<CompoundVariant<TOwner, TSlots>>
    where TSlots : ISlots, new()
    where TOwner : ISlottable<TSlots>
{
    private readonly List<CompoundVariant<TOwner, TSlots>> _variants = [];

    /// <summary>
    /// Add a new compound variant.
    /// </summary>
    public void Add(CompoundVariant<TOwner, TSlots> entry)
        => _variants.Add(entry);

    /// <inheritdoc/>
    public IEnumerator<CompoundVariant<TOwner, TSlots>> GetEnumerator()
        => _variants.GetEnumerator();

    IEnumerator IEnumerable.GetEnumerator()
        => GetEnumerator();
}
