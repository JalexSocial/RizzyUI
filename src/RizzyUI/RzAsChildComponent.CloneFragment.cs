
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.RenderTree;
using RizzyUI.Utility.Parser;

namespace RizzyUI;

/// <content>
///  This partial file adds the `CloneFragment` helper to <see cref="RzComponent"/>.
/// </content>
[SuppressMessage("Usage", "BL0006:Do not use RenderTree types")]
[SuppressMessage("Usage", "ASP0006:Do not use non-literal sequence numbers")]
public abstract partial class RzAsChildComponent : RzComponent
{
    /// <summary>
    /// Clones a <paramref name="fragment"/> that is expected to have &lt;b&gt;exactly one&lt;/b&gt;
    /// root (either a DOM element or a component) and returns a new <see cref="RenderFragment"/>
    /// in which the root node is patched with the supplied <paramref name="attributes"/>.
    /// <list type="bullet">
    /// <item>
    ///     <description>
    ///     Attributes already defined in the incoming fragment &lt;b&gt;win&lt;/b&gt; over the supplied
    ///     <paramref name="attributes"/>—mirroring &lt;c&gt;React.cloneElement&lt;/c&gt; semantics in shadcn/ui.
    ///     </description>
    /// </item>
    /// <item>
    ///     <description>
    ///     When the root is a DOM element, only attributes whose names begin with a lower‑case
    ///     letter are considered. (Upper‑case names are assumed to be Blazor component
    ///     parameters and are ignored.)  The exception is the &lt;c&gt;Id&lt;/c&gt; attribute, which is passed through
    ///     to the child Element as &lt;c&gt;id&lt;/c&gt; (lower‑case).
    ///     </description>
    /// </item>
    /// <item>
    ///     <description>
    ///     If both the fragment and <paramref name="attributes"/> specify the &lt;c&gt;class&lt;/c&gt;
    ///     attribute, they are merged using <c>TwMerge.Merge(string?, string?)</c>,
    ///     so that utilities in the fragment take precedence while conflicts are resolved.
    ///     </description>
    /// </item>
    /// <item>
    ///     <description>
    ///     If the fragment contains &lt;i&gt;no&lt;/i&gt; frames, an empty fragment is returned.
    ///     If it contains multiple top‑level roots, an <see cref="InvalidOperationException"/>
    ///     is thrown, instructing the developer to wrap siblings in a container.
    ///     </description>
    /// </item>
    /// </list>
    /// </summary>
    /// <param name="fragment">The original <see cref="RenderFragment"/> to clone.</param>
    /// <param name="attributes">Base attributes that will be applied &lt;i&gt;unless&lt;/i&gt; the fragment already defines them.</param>
    /// <returns>A cloned <see cref="RenderFragment"/> with merged attributes.</returns>
    /// <exception cref="InvalidOperationException">Thrown when the supplied fragment has more than one root or its root is neither an element nor a component.</exception>
    protected RenderFragment CloneFragment(RenderFragment fragment, IDictionary<string, object?>? attributes = null)
    {
        if (fragment is null)
            throw new ArgumentNullException(nameof(fragment));

        // Capture the fragment into a temporary builder
        var probe = new RenderTreeBuilder();
        fragment(probe);

        var range = probe.GetFrames();
        if (range.Count == 0)
        {
            // Empty fragment → return an empty fragment
            return _ => { };
        }

        var frames = range.Array;
        var root = frames[0];

        bool rootIsElement = root.FrameType == RenderTreeFrameType.Element;
        bool rootIsComponent = root.FrameType == RenderTreeFrameType.Component;
        bool rootIsMarkup = root.FrameType == RenderTreeFrameType.Markup;

        if (!rootIsElement && !rootIsComponent && !rootIsMarkup)
        {
            throw new InvalidOperationException("CloneFragment expects the RenderFragment to have exactly one root element, component, or markup. Wrap multiple nodes in a container element/component.");
        }

        int rootLen = GetSubtreeLength(root);
        if (rootLen != range.Count)
        {
            throw new InvalidOperationException("CloneFragment detected multiple top-level nodes. Please wrap sibling nodes in a container element or component.");
        }

        // D-25: the component puts its behavior on the child, so the child cannot declare its own
        // Alpine scope (element, component and markup children alike).
        if (rootIsMarkup)
        {
            var scope = ChildScopeDirective().Match(root.MarkupContent ?? string.Empty);
            if (scope.Success)
                throw RzDirectiveRules.ChildScopeException(GetType(), scope.Groups[1].Value);
        }
        else
        {
            for (var a = 1; a < range.Count && frames[a].FrameType == RenderTreeFrameType.Attribute; a++)
            {
                if (RzDirectiveRules.IsScopeDirective(frames[a].AttributeName))
                    throw RzDirectiveRules.ChildScopeException(GetType(), frames[a].AttributeName);
            }
        }

        // D-25: the component's handlers go onto the child in Alpine's @event form, so a handler the
        // child declares itself (x-on:click) runs alongside instead of replacing them.
        if (attributes is not null && attributes.Keys.Any(k => k.StartsWith("x-on:", StringComparison.OrdinalIgnoreCase)))
        {
            attributes = attributes.ToDictionary(kv => RzDirectiveRules.ToShorthand(kv.Key), kv => kv.Value, StringComparer.OrdinalIgnoreCase);
        }

        if (rootIsMarkup)
        {
            if (attributes is null || attributes.Count == 0)
            {
                return fragment; // No attributes to merge, return original
            }

            // Use the new utility to merge attributes into the markup string.
            // CAC-008: the same binding in the other Alpine spelling (":attr" for "x-bind:attr") is
            // removed from the child (a null value removes it), so only the component's binding stays.
            var markupAttributes = new Dictionary<string, object?>(attributes, StringComparer.OrdinalIgnoreCase);
            foreach (var key in attributes.Keys)
            {
                if (RzDirectiveRules.BindingAlias(key) is { } alias && !markupAttributes.ContainsKey(alias))
                    markupAttributes[alias] = null;
            }

            var mergedMarkup = HtmlUtils.MergeRootElementAttributes(
                TwMerge,
                root.MarkupContent ?? string.Empty,
                markupAttributes,
                new HtmlUtils.MergeOptions
                {
                    // The element's own attributes win, as on the element path below (class is merged
                    // with TwMerge). Joining values with a space produced invalid ids and broken
                    // x-data, href and aria-* values. Bindings the component computes win (D-25).
                    ConflictPolicyResolver = name =>
                    {
                        if (!RzDirectiveRules.IsBinding(name))
                            return HtmlUtils.AttrConflictPolicy.KeepExisting;
                        RzDirectiveRules.WarnAsChild(DirectiveServices, GetType(), name);
                        return HtmlUtils.AttrConflictPolicy.Replace;
                    }
                });

            // Return a new fragment that renders the modified markup.
            return builder => builder.AddMarkupContent(0, mergedMarkup);
        }

        // Prepare the base attributes (caller‑supplied props)
        var baseAttrs = attributes is null
            ? new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase)
            : new Dictionary<string, object?>(attributes, StringComparer.OrdinalIgnoreCase);

        // For DOM root, drop attributes that begin with an uppercase letter
        if (rootIsElement)
        {
            // Remove attributes that are not lower-case (assumed to be component parameters)
            foreach (var key in baseAttrs.Keys.ToArray())
            {
                if (key.Length == 0) { baseAttrs.Remove(key); continue; }

                if (!char.IsUpper(key[0])) continue;

                var value = baseAttrs[key];
                baseAttrs.Remove(key);

                // Id and Href become the element's id and href. The dictionary is case-insensitive,
                // so Add("id") while "Id" was present threw (RZUI-039): remove first, then set.
                if (key is "Id" or "Href")
                {
                    baseAttrs[key.ToLowerInvariant()] = value;
                }
            }
        }

        // Return a fragment that replays frames and applies precedence rules
        return builder => EmitRoot(builder, frames, baseAttrs, rootIsElement);
    }

    /* ──────────────────────────── internal helpers ───────────────────────────── */

    private void EmitRoot(RenderTreeBuilder b, RenderTreeFrame[] frames, IDictionary<string, object?> baseAttrs, bool rootIsElement)
    {
        // root frame is always frames[0]
        ref var root = ref frames[0];
        int originalRootIndex = 0;

        if (rootIsElement)
        {
            b.OpenElement(root.Sequence, root.ElementName);
            if (root.ElementKey != null) b.SetKey(root.ElementKey);
        }
        else
        {
            b.OpenComponent(root.Sequence, root.ComponentType);
            if (root.ComponentKey != null) b.SetKey(root.ComponentKey);
        }

        // Drain any original attributes (they “win” over baseAttrs)
        CopyAttributesWithPrecedence(b, frames, ref originalRootIndex, baseAttrs);

        // D-25: directives this component forwards to a component child (RzClipboard's own x-data on
        // an RzButton) are the library's, not the caller's: mark them so the child's reserved-directive
        // check lets them through. baseAttrs now holds exactly the attributes that were appended.
        if (!rootIsElement)
        {
            var forwarded = baseAttrs.Keys.Where(k => k.StartsWith("x-", StringComparison.OrdinalIgnoreCase)).ToArray();
            if (forwarded.Length > 0)
                b.AddAttribute(int.MaxValue - 1, RzDirectiveRules.ForwardedAttribute, string.Join(',', forwarded));
        }
        // originalRootIndex is now the first child/frame after attributes

        // Compute exactly how many child‐frames remain under this root:
        //   root.SubtreeLength includes root + all attribute frames + all descendant frames
        //   so descendantFramesCount = root.SubtreeLength – 1 – attributeFrameCount
        // and attributeFrameCount == originalRootIndex – originalRootIndexOfRoot – 1
        // but simpler: childCount = root.SubtreeLength – originalRootIndex
        int childCount = rootIsElement
            ? root.ElementSubtreeLength - originalRootIndex
            : root.ComponentSubtreeLength - originalRootIndex;

        // Replay just those child frames
        ReplayChildren(b, frames, originalRootIndex, childCount);

        if (rootIsElement)
            b.CloseElement();
        else
            b.CloseComponent();
    }

    /// <summary>
    /// Copies attribute frames from <paramref name="frames"/> into <paramref name="b"/>, letting
    /// those original attributes override any matching keys in <paramref name="baseAttrs"/>. After
    /// originals are copied, remaining <paramref name="baseAttrs"/> entries are appended. For the
    /// &lt;c&gt;class&lt;/c&gt; attribute, <c>TwMerge.Merge(string?, string?)</c> is used to merge
    /// Tailwind class lists, with the original (fragment) classes taking precedence.
    /// </summary>
    private void CopyAttributesWithPrecedence(RenderTreeBuilder b, RenderTreeFrame[] frames, ref int idx, IDictionary<string, object?> baseAttrs)
    {
        int i = idx + 1;
        int maxSeq = -1;

        // First copy original attributes (they win)
        while (i < frames.Length && frames[i].FrameType == RenderTreeFrameType.Attribute)
        {
            var attr = frames[i];
            var name = attr.AttributeName;
            var val = attr.AttributeValue;

            if (string.Equals(name, "class", StringComparison.OrdinalIgnoreCase))
            {
                baseAttrs.TryGetValue("class", out var baseClassObj);
                var baseClass = baseClassObj?.ToString();
                var originalClass = val?.ToString();
                // The child's classes win Tailwind conflicts, as on the markup path (RZUI-039).
                val = TwMerge.Merge([baseClass, originalClass]) ?? string.Empty;
                baseAttrs.Remove("class");
            }
            else if (RzDirectiveRules.IsBinding(name) && baseAttrs.TryGetValue(name, out var computed))
            {
                // D-25: a binding the component computes (x-bind:aria-expanded) wins over the child's.
                RzDirectiveRules.WarnAsChild(DirectiveServices, GetType(), name);
                val = computed;
                baseAttrs.Remove(name);
            }
            else if (RzDirectiveRules.BindingAlias(name) is { } alias && baseAttrs.ContainsKey(alias))
            {
                // CAC-008: the same binding in the other spelling (":aria-selected" for the component's
                // "x-bind:aria-selected"): drop the child's; the component's is appended below.
                RzDirectiveRules.WarnAsChild(DirectiveServices, GetType(), name);
                i++;
                continue;
            }
            else
            {
                // Original overrides base
                baseAttrs.Remove(name);
            }

            b.AddAttribute(attr.Sequence, name, val);
            maxSeq = Math.Max(maxSeq, attr.Sequence);
            i++;
        }

        // Append remaining base attributes
        int seq = maxSeq + 1;
        foreach (var kv in baseAttrs)
        {
            b.AddAttribute(seq++, kv.Key, kv.Value);
        }

        idx = i; // advance caller index past attributes
    }

    private static void CopyAttributesVerbatim(RenderTreeBuilder b, RenderTreeFrame[] frames, ref int idx)
    {
        int i = idx + 1;
        while (i < frames.Length && frames[i].FrameType == RenderTreeFrameType.Attribute)
        {
            var a = frames[i];
            b.AddAttribute(a.Sequence, a.AttributeName, a.AttributeValue);
            i++;
        }
        idx = i;
    }

    private static void ReplayChildren(RenderTreeBuilder b, RenderTreeFrame[] frames, int start, int length)
    {
        int i = start;
        int end = start + length;

        while (i < end)
        {
            var f = frames[i];

            switch (f.FrameType)
            {
                case RenderTreeFrameType.Element:
                    {
                        // Remember where this element’s frame sits
                        int elementIndex = i;
                        int subtreeLength = f.ElementSubtreeLength;

                        // Open it
                        b.OpenElement(f.Sequence, f.ElementName);
                        if (f.ElementKey != null) b.SetKey(f.ElementKey);

                        // Drain its attributes (they get written verbatim)
                        CopyAttributesVerbatim(b, frames, ref i);

                        // Now i == elementIndex + 1 + attributeCount
                        // So compute how many real children remain in this subtree:
                        int childCount = subtreeLength - (i - elementIndex);

                        // Recurse into exactly that many child frames
                        ReplayChildren(b, frames, i, childCount);

                        // Close the element
                        b.CloseElement();

                        // Skip the entire subtree in one jump:
                        // elementIndex + subtreeLength = first frame after this subtree
                        i = elementIndex + subtreeLength;
                    }
                    break;

                case RenderTreeFrameType.Component:
                    {
                        int componentIndex = i;
                        int subtreeLength = f.ComponentSubtreeLength;

                        b.OpenComponent(f.Sequence, f.ComponentType);
                        if (f.ComponentKey != null) b.SetKey(f.ComponentKey);

                        CopyAttributesVerbatim(b, frames, ref i);
                        int childCount = subtreeLength - (i - componentIndex);
                        ReplayChildren(b, frames, i, childCount);

                        b.CloseComponent();
                        i = componentIndex + subtreeLength;
                    }
                    break;

                case RenderTreeFrameType.Region:
                    {
                        // Regions never have attributes, so a simple pattern works
                        int regionIndex = i;
                        int subtreeLength = f.RegionSubtreeLength;

                        // Recurse into its children
                        ReplayChildren(b, frames, i + 1, subtreeLength - 1);

                        // Skip entire region
                        i = regionIndex + subtreeLength;
                    }
                    break;

                case RenderTreeFrameType.Text:
                    b.AddContent(f.Sequence, f.TextContent);
                    i++;
                    break;

                case RenderTreeFrameType.Markup:
                    b.AddMarkupContent(f.Sequence, f.MarkupContent);
                    i++;
                    break;

                case RenderTreeFrameType.ElementReferenceCapture:
                    b.AddElementReferenceCapture(f.Sequence, (Action<ElementReference>)f.ElementReferenceCaptureAction!);
                    i++;
                    break;

                case RenderTreeFrameType.ComponentReferenceCapture:
                    b.AddComponentReferenceCapture(f.Sequence, (Action<object>)f.ComponentReferenceCaptureAction!);
                    i++;
                    break;

                default:
                    // Skip any frame types we’re not explicitly handling
                    i++;
                    break;
            }
        }
    }

    private static int GetSubtreeLength(in RenderTreeFrame frame) => frame.FrameType switch
    {
        RenderTreeFrameType.Element => frame.ElementSubtreeLength,
        RenderTreeFrameType.Component => frame.ComponentSubtreeLength,
        RenderTreeFrameType.Region => frame.RegionSubtreeLength,
        _ => 1
    };

    /// <summary>x-data, x-init or x-load(-*) on the root element of a markup child.</summary>
    [System.Text.RegularExpressions.GeneratedRegex(@"^\s*<[A-Za-z][^>]*?\s(x-data|x-init|x-load[\w-]*)(?=[\s=/>])", System.Text.RegularExpressions.RegexOptions.IgnoreCase)]
    private static partial System.Text.RegularExpressions.Regex ChildScopeDirective();

    /// <summary>
    /// The id the single root of <paramref name="content"/> declares (an element's or markup's
    /// <c>id</c>, a component's <c>Id</c> or <c>id</c>), or null. With <c>AsChild</c>, a component adopts
    /// it and derives its references from it (decision D-26).
    /// </summary>
    protected static string? ChildRootId(RenderFragment? content)
    {
        if (content is null) return null;
        var probe = new RenderTreeBuilder();
        content(probe);
        var range = probe.GetFrames();
        if (range.Count == 0) return null;
        var frames = range.Array;
        if (frames[0].FrameType == RenderTreeFrameType.Markup)
        {
            var match = MarkupRootId().Match(frames[0].MarkupContent ?? string.Empty);
            return match.Success ? System.Net.WebUtility.HtmlDecode(match.Groups[1].Value) : null;
        }
        for (var i = 1; i < range.Count && frames[i].FrameType == RenderTreeFrameType.Attribute; i++)
        {
            if (string.Equals(frames[i].AttributeName, "id", StringComparison.OrdinalIgnoreCase)
                && frames[i].AttributeValue?.ToString() is { Length: > 0 } id)
                return id;
        }
        return null;
    }

    private static readonly HashSet<string> InteractiveElements = new(StringComparer.OrdinalIgnoreCase)
        { "button", "a", "input", "select", "textarea" };

    /// <summary>
    /// The interactive root of <paramref name="content"/> (an element such as <c>button</c> or <c>a</c>, or a
    /// RizzyUI component that renders one, such as <see cref="RzButton"/>), or null. Leading whitespace is
    /// skipped; text or non-interactive roots return null.
    /// </summary>
    internal static string? InteractiveChildRoot(RenderFragment? content)
    {
        if (content is null) return null;
        var probe = new RenderTreeBuilder();
        content(probe);
        var range = probe.GetFrames();
        var frames = range.Array;
        var i = 0;
        while (i < range.Count)
        {
            var frame = frames[i];
            switch (frame.FrameType)
            {
                case RenderTreeFrameType.Markup:
                case RenderTreeFrameType.Text:
                    var text = frame.FrameType == RenderTreeFrameType.Markup ? frame.MarkupContent : frame.TextContent;
                    if (string.IsNullOrWhiteSpace(text)) { i++; continue; }
                    var tag = MarkupRootTag().Match(text);
                    return tag.Success && InteractiveElements.Contains(tag.Groups[1].Value) ? $"<{tag.Groups[1].Value.ToLowerInvariant()}>" : null;
                case RenderTreeFrameType.Element:
                    return InteractiveElements.Contains(frame.ElementName) ? $"<{frame.ElementName.ToLowerInvariant()}>" : null;
                case RenderTreeFrameType.Component:
                    return frame.ComponentType == typeof(RzButton) || frame.ComponentType == typeof(RzLink)
                        ? frame.ComponentType.Name
                        : null;
                case RenderTreeFrameType.Region:
                    i++; // look inside the region
                    continue;
                default:
                    return null;
            }
        }
        return null;
    }

    /// <summary>The tag name of a markup child's root element.</summary>
    [System.Text.RegularExpressions.GeneratedRegex(@"^\s*<([A-Za-z][\w-]*)")]
    private static partial System.Text.RegularExpressions.Regex MarkupRootTag();

    /// <summary>Whether the single root of <paramref name="content"/> is an element or markup (not a component).</summary>
    protected static bool ChildRootIsElement(RenderFragment? content)
    {
        if (content is null) return false;
        var probe = new RenderTreeBuilder();
        content(probe);
        var range = probe.GetFrames();
        return range.Count > 0 && range.Array[0].FrameType is RenderTreeFrameType.Element or RenderTreeFrameType.Markup;
    }

    /// <summary>The id attribute of a markup child's root element.</summary>
    [System.Text.RegularExpressions.GeneratedRegex(@"^\s*<[A-Za-z][^>]*?\sid\s*=\s*[""']([^""']+)[""']", System.Text.RegularExpressions.RegexOptions.IgnoreCase)]
    private static partial System.Text.RegularExpressions.Regex MarkupRootId();
}
