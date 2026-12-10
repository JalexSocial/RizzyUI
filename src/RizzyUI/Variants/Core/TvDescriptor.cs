// Derived from TailwindVariants.NET (https://github.com/Denny09310/tailwind-variants-dotnet), MIT License.
// See THIRD-PARTY-NOTICES.md at the repository root.

using RizzyUI.Variants.Models;

using static RizzyUI.Variants.TvHelpers;

namespace RizzyUI.Variants;

/// <summary>
/// Non-generic interface for variant descriptors, enabling polymorphic access to configuration.
/// </summary>
public interface ITvDescriptor
{
    /// <summary>
    /// Gets the collection of compiled compound variants that define
    /// conditional style combinations based on multiple variant values.
    /// </summary>
    IReadOnlyCollection<ICompiledCompoundVariant>? CompoundVariants { get; }

    /// <summary>
    /// Gets the parent descriptor from which this descriptor inherits configuration.
    /// </summary>
    ITvDescriptor? Extends { get; }

    /// <summary>
    /// Gets the computed slot-to-CSS class mappings, including inherited slots.
    /// </summary>
    IReadOnlyDictionary<string, string> Slots { get; }

    /// <summary>
    /// Gets the collection of compiled variants that define individual style variations.
    /// </summary>
    IReadOnlyCollection<ICompiledVariant>? Variants { get; }

    /// <summary>
    /// Gets the computed slot-to-CSS class mappings applied after variants and compound variants,
    /// including inherited overrides.
    /// </summary>
    IReadOnlyDictionary<string, string> Overrides => EmptyOverrides;

    /// <summary>
    /// Gets the name of the base slot.
    /// </summary>
    string BaseSlot => "base";

    /// <summary>
    /// Gets the names of ancestors' base slots that differ from <see cref="BaseSlot"/>. Classes an ancestor gives its
    /// base slot go to this descriptor's base slot.
    /// </summary>
    IReadOnlyCollection<string> BaseSlotAliases => [];

    private static readonly IReadOnlyDictionary<string, string> EmptyOverrides =
        new Dictionary<string, string>(StringComparer.Ordinal);
}

/// <summary>
/// Represents the configuration options for a component's classes, including base classes, slots, variants, and compound variants.
/// </summary>
/// <typeparam name="TOwner">The type that owns the slots and variants.</typeparam>
/// <typeparam name="TSlots">The type representing the slots, which must implement <see cref="ISlots"/>.</typeparam>
public sealed class TvDescriptor<TOwner, TSlots> : ITvDescriptor
    where TSlots : ISlots, new()
    where TOwner : ISlottable<TSlots>
{
    private IReadOnlyCollection<ICompiledCompoundVariant>? _compounds;
    private IReadOnlyDictionary<string, string> _overrides = default!;
    private string _baseSlot = default!;
    private HashSet<string> _baseSlotAliases = default!;
    private IReadOnlyDictionary<string, string> _slots = default!;
    private IReadOnlyCollection<ICompiledVariant>? _variants;

    /// <summary>
    /// Initializes a new instance of the <see cref="TvDescriptor{TOwner, TSlots}"/> class.
    /// </summary>
    /// <param name="extends">The parent descriptor to inherit configuration from.</param>
    /// <param name="base">The base CSS classes to apply to the base slot.</param>
    /// <param name="slots">A collection mapping slot accessors to their corresponding CSS class values.</param>
    /// <param name="variants">A collection of variant definitions, each keyed by an accessor expression.</param>
    /// <param name="compoundVariants">A collection of compound variants, which apply additional classes based on specific predicates.</param>
    /// <param name="overrides">Classes applied to each slot after the variants and compound variants; see <see cref="Overrides"/>.</param>
    public TvDescriptor(
        ITvDescriptor? extends = null,
        ClassValue? @base = null,
        SlotCollection<TSlots>? slots = null,
        VariantCollection<TOwner, TSlots>? variants = null,
        CompoundVariantCollection<TOwner, TSlots>? compoundVariants = null,
        SlotCollection<TSlots>? overrides = null)
    {
        Extends = extends;
        Base = @base;
        Slots = slots;
        Variants = variants;
        CompoundVariants = compoundVariants;
        Overrides = overrides;

        Precompute();
    }

    /// <summary>
    /// The base CSS classes to apply to the base slot.
    /// </summary>
    public ClassValue? Base { get; }

    /// <summary>
    /// A collection of compound variants, which apply additional classes based on specific predicates.
    /// </summary>
    public CompoundVariantCollection<TOwner, TSlots>? CompoundVariants { get; }

    /// <summary>
    /// Gets the parent descriptor from which this descriptor inherits configuration.
    /// </summary>
    public ITvDescriptor? Extends { get; }

    /// <summary>
    /// A collection mapping slot accessors to their corresponding CSS class values.
    /// </summary>
    public SlotCollection<TSlots>? Slots { get; }

    /// <summary>
    /// A collection of variant definitions, each keyed by an accessor expression.
    /// </summary>
    public VariantCollection<TOwner, TSlots>? Variants { get; }

    /// <summary>
    /// Gets the classes applied to each slot after the variants and compound variants, before the component's
    /// own <c>Classes</c> and <c>class</c>. Use them to replace classes a variant adds, such as a shadow every
    /// color variant sets: a slot's base classes come before the variants, so they lose to them.
    /// </summary>
    public SlotCollection<TSlots>? Overrides { get; }

    #region Explicit Implementations

    /// <summary>
    /// Gets the precomputed compound variants definitions.
    /// This collection is populated during initialization by compiling compound variant expressions and merging with extended variants.
    /// </summary>

    IReadOnlyCollection<ICompiledCompoundVariant>? ITvDescriptor.CompoundVariants => _compounds;

    /// <summary>
    /// Gets the precomputed slot-to-CSS class mappings, including inherited slots from parent descriptors.
    /// This dictionary is populated during initialization by merging base classes, top-level slots, and extended slots.
    /// </summary>
    IReadOnlyDictionary<string, string> ITvDescriptor.Slots => _slots;

    /// <summary>
    /// Gets the precomputed variant definitions with compiled accessors for runtime evaluation.
    /// This collection is populated during initialization by compiling variant expressions and merging with extended variants.
    /// </summary>
    IReadOnlyCollection<ICompiledVariant>? ITvDescriptor.Variants => _variants;

    IReadOnlyDictionary<string, string> ITvDescriptor.Overrides => _overrides;

    string ITvDescriptor.BaseSlot => _baseSlot;

    IReadOnlyCollection<string> ITvDescriptor.BaseSlotAliases => _baseSlotAliases;

    #endregion Explicit Implementations

    #region Precompute helpers

    // Extending follows tailwind-variants: inherited classes come first and this descriptor's own come
    // last, so Tailwind Merge resolves a conflict in favor of the child. A parent's combined collections
    // already include its own ancestors, so only the immediate parent is read.

    private void Precompute()
    {
        PrecomputeBaseSlot();
        _slots = PrecomputeBaseAndTopLevelSlots();
        _variants = PrecomputeVariantDefinitions();
        _compounds = PrecomputeCompoundVariantsDefinitions();
        _overrides = PrecomputeOverrides();
    }

    // A parent's base slot may have another name, such as "input" under "sidebar-input". The parent's base classes
    // belong to this descriptor's base slot, so its name and its ancestors' base slot names are aliases for it.
    private void PrecomputeBaseSlot()
    {
        _baseSlot = GetSlot<TSlots>(s => s.Base);
        _baseSlotAliases = new HashSet<string>(StringComparer.Ordinal);

        if (Extends is null)
        {
            return;
        }

        _baseSlotAliases.Add(Extends.BaseSlot);
        _baseSlotAliases.UnionWith(Extends.BaseSlotAliases);
        _baseSlotAliases.Remove(_baseSlot);
    }

    // Returns the inherited classes with an ancestor's base slot renamed to this descriptor's.
    private Dictionary<string, string> Inherited(IReadOnlyDictionary<string, string> inherited)
    {
        var map = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var (name, classes) in inherited)
        {
            var slot = _baseSlotAliases.Contains(name) ? _baseSlot : name;
            map[slot] = map.TryGetValue(slot, out var existing) ? JoinClasses(existing, classes) : classes;
        }

        return map;
    }

    private IReadOnlyDictionary<string, string> PrecomputeOverrides()
    {
        var inherited = Extends?.Overrides is { Count: > 0 } parentOverrides ? Inherited(parentOverrides) : null;
        if (Overrides is null)
        {
            return inherited ?? new Dictionary<string, string>(StringComparer.Ordinal);
        }

        var map = inherited ?? new Dictionary<string, string>(StringComparer.Ordinal);

        foreach (var (key, value) in Overrides)
        {
            var name = GetSlot(key);
            var classes = value.ToString();
            map[name] = map.TryGetValue(name, out var parentClasses) ? JoinClasses(parentClasses, classes) : classes;
        }

        return map;
    }

    private Dictionary<string, string> PrecomputeBaseAndTopLevelSlots()
    {
        var own = new Dictionary<string, string>(StringComparer.Ordinal);

        if (Slots is not null)
        {
            foreach (var (key, value) in Slots)
            {
                own[GetSlot(key)] = value.ToString();
            }
        }

        if (Base is not null)
        {
            own[GetSlot<TSlots>(s => s.Base)] = Base.ToString();
        }

        if (Extends?.Slots is not { Count: > 0 } inherited)
        {
            return own;
        }

        var map = Inherited(inherited);
        foreach (var (name, classes) in own)
        {
            map[name] = map.TryGetValue(name, out var parentClasses)
                ? JoinClasses(parentClasses, classes)
                : classes;
        }

        return map;
    }

    private List<ICompiledCompoundVariant>? PrecomputeCompoundVariantsDefinitions()
    {
        List<ICompiledCompoundVariant>? compounds = Extends?.CompoundVariants is { Count: > 0 } inherited
            ? [.. inherited]
            : null;

        if (CompoundVariants is not null)
        {
            compounds ??= [];
            foreach (var cv in CompoundVariants)
            {
                compounds.Add(new CompiledCompoundVariant<TOwner, TSlots>(cv.Predicate, WithClass(cv)));
            }
        }

        return compounds;
    }

    private List<ICompiledVariant>? PrecomputeVariantDefinitions()
    {
        List<ICompiledVariant>? variants = Extends?.Variants is { Count: > 0 } inherited
            ? [.. inherited]
            : null;

        if (Variants is not null)
        {
            variants ??= [];
            foreach (var (key, value) in Variants)
            {
                variants.Add(new CompiledVariant<TOwner, TSlots>(key, value, key.Compile()));
            }
        }

        return variants;
    }

    private static string JoinClasses(string first, string second)
        => first.Length == 0 ? second : second.Length == 0 ? first : first + " " + second;

    /// <summary>
    /// Returns the compound variant's slot classes with its <see cref="CompoundVariant{TOwner, TSlots}.Class"/>
    /// added to the base slot, without changing the compound variant itself, so a collection can be shared
    /// between descriptors.
    /// </summary>
    private static SlotCollection<TSlots> WithClass(CompoundVariant<TOwner, TSlots> cv)
    {
        if (string.IsNullOrEmpty(cv.Class))
        {
            return cv.Slots;
        }

        var slots = new SlotCollection<TSlots>();
        foreach (var (key, value) in cv.Slots)
        {
            slots.Add(key, value);
        }
        slots.Add(cv.Class);
        return slots;
    }

    #endregion Precompute helpers
}
