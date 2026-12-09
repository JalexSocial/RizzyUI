// Derived from TailwindVariants.NET (https://github.com/Denny09310/tailwind-variants-dotnet), MIT License.
// See THIRD-PARTY-NOTICES.md at the repository root.

namespace RizzyUI.Variants;

/// <summary>
/// A delegate that returns a slot's classes from a typed slots object.
/// </summary>
public delegate string? SlotAccessor<TSlots>(TSlots slots)
    where TSlots : ISlots, new();

/// <summary>
/// Variant accessor that given an owner returns an object (selected variant).
/// </summary>
public delegate object? VariantAccessor<TOwner>(TOwner owner);
