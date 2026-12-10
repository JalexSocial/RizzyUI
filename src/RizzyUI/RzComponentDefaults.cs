using System.Linq.Expressions;
using System.Reflection;
using Microsoft.AspNetCore.Components;

namespace RizzyUI;

/// <summary>
///     Default parameter values that a theme gives its components, for example a smaller default
///     <see cref="RzButton.Size" />. A default applies only when the markup does not set that parameter: a value set
///     on the component always wins. Use it through <see cref="RzTheme.Defaults" />.
/// </summary>
/// <example>
///     <code>
///     var compact = RzTheme.VercelTheme.With(theme =>
///         theme.Defaults.Set((RzButton b) => b.Size, Size.Small));
///     </code>
/// </example>
public sealed class RzComponentDefaults
{
    private readonly Dictionary<Type, List<Entry>> _entries;

    /// <summary>
    ///     Initializes an empty set of defaults.
    /// </summary>
    public RzComponentDefaults() => _entries = [];

    private RzComponentDefaults(Dictionary<Type, List<Entry>> entries) => _entries = entries;

    /// <summary>
    ///     Gets the number of defaults that are set.
    /// </summary>
    public int Count => _entries.Values.Sum(list => list.Count);

    /// <summary>
    ///     Sets the default value of a component parameter. Setting the same parameter again replaces the value.
    /// </summary>
    /// <typeparam name="TComponent">
    ///     The component the default applies to. It also applies to components derived from it; a default set for
    ///     the derived component wins.
    /// </typeparam>
    /// <typeparam name="TValue">The parameter's type.</typeparam>
    /// <param name="parameter">The parameter, as a property access such as <c>(RzButton b) =&gt; b.Size</c>.</param>
    /// <param name="value">The value the component gets when its markup does not set the parameter.</param>
    /// <returns>This instance, so calls can be chained.</returns>
    /// <exception cref="ArgumentNullException">Thrown when <paramref name="parameter" /> is <see langword="null" />.</exception>
    /// <exception cref="ArgumentException">
    ///     Thrown when <paramref name="parameter" /> is not a settable <see cref="ParameterAttribute" /> property of
    ///     <typeparamref name="TComponent" />.
    /// </exception>
    public RzComponentDefaults Set<TComponent, TValue>(Expression<Func<TComponent, TValue>> parameter, TValue value)
        where TComponent : RzComponent
    {
        ArgumentNullException.ThrowIfNull(parameter);

        var property = GetParameterProperty(parameter);

        if (!_entries.TryGetValue(typeof(TComponent), out var list))
        {
            list = [];
            _entries[typeof(TComponent)] = list;
        }

        list.RemoveAll(entry => entry.Property == property);
        list.Add(new Entry(property, value));
        return this;
    }

    /// <summary>
    ///     Removes the default for a component parameter, if one is set.
    /// </summary>
    /// <typeparam name="TComponent">The component the default was set for.</typeparam>
    /// <typeparam name="TValue">The parameter's type.</typeparam>
    /// <param name="parameter">The parameter, as a property access such as <c>(RzButton b) =&gt; b.Size</c>.</param>
    /// <returns><see langword="true" /> when a default was removed.</returns>
    /// <exception cref="ArgumentNullException">Thrown when <paramref name="parameter" /> is <see langword="null" />.</exception>
    /// <exception cref="ArgumentException">
    ///     Thrown when <paramref name="parameter" /> is not a settable <see cref="ParameterAttribute" /> property of
    ///     <typeparamref name="TComponent" />.
    /// </exception>
    public bool Remove<TComponent, TValue>(Expression<Func<TComponent, TValue>> parameter)
        where TComponent : RzComponent
    {
        ArgumentNullException.ThrowIfNull(parameter);

        var property = GetParameterProperty(parameter);
        return _entries.TryGetValue(typeof(TComponent), out var list) && list.RemoveAll(entry => entry.Property == property) > 0;
    }

    /// <summary>
    ///     Returns a copy that can be changed without changing this instance.
    /// </summary>
    internal RzComponentDefaults Copy()
        => new(_entries.ToDictionary(pair => pair.Key, pair => new List<Entry>(pair.Value)));

    /// <summary>
    ///     Sets the defaults that apply to <paramref name="component" />, those for its base types first. Called
    ///     before the component's parameters are set, so the markup's values overwrite them.
    /// </summary>
    internal void Apply(RzComponent component)
    {
        if (_entries.Count == 0)
        {
            return;
        }

        ApplyFor(component.GetType(), component);
    }

    private void ApplyFor(Type? type, RzComponent component)
    {
        if (type is null || !typeof(RzComponent).IsAssignableFrom(type))
        {
            return;
        }

        ApplyFor(type.BaseType, component);

        if (_entries.TryGetValue(type, out var list))
        {
            foreach (var entry in list)
            {
                entry.Property.SetValue(component, entry.Value);
            }
        }
    }

    private static PropertyInfo GetParameterProperty<TComponent, TValue>(Expression<Func<TComponent, TValue>> parameter)
    {
        if (parameter.Body is MemberExpression { Member: PropertyInfo property } member
            && member.Expression == parameter.Parameters[0]
            && property.GetCustomAttribute<ParameterAttribute>(inherit: true) is not null
            && property.GetSetMethod(nonPublic: true) is not null)
        {
            return property;
        }

        throw new ArgumentException(
            $"'{parameter}' must be a [Parameter] property of {typeof(TComponent).Name}, such as (RzButton b) => b.Size.",
            nameof(parameter));
    }

    private readonly record struct Entry(PropertyInfo Property, object? Value);
}
