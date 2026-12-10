// Derived from TailwindVariants.NET (https://github.com/Denny09310/tailwind-variants-dotnet), MIT License.
// See THIRD-PARTY-NOTICES.md at the repository root.

using System.Diagnostics.CodeAnalysis;

namespace RizzyUI.Variants;

/// <summary>
/// Generic variant storage interface used by VariantCollection.
/// </summary>
public interface IVariant<TSlots>
    where TSlots : ISlots, new()
{
    /// <summary>
    /// Try to get the SlotCollection for the given key.
    /// </summary>
    bool TryGetSlots<TKey>(TKey key, [MaybeNullWhen(false)] out SlotCollection<TSlots> slots);
}
