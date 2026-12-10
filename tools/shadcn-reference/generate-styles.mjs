// Generates RizzyUI's styling from shadcn-reference.json and the mapping (see mapping/index.mjs):
//   - each mapped descriptor's StructureDescriptor (shadcn's layout classes) and DefaultDescriptor (the structure
//     with shadcn's Vega style), in a .Default.g.cs partial next to the component
//   - src/RizzyUI/Styles/<Name>/RzStyles.<Name>.g.cs for every shadcn style, Vega included
//   - src/RizzyUI.Tests/Parity/parity-manifest.json, which DescriptorParityTests checks every style against
// Usage: node tools/shadcn-reference/generate-styles.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mapping from './mapping/index.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../..');
const reference = JSON.parse(fs.readFileSync(path.join(repoRoot, 'src/RizzyUI.Tests/Parity/shadcn-reference.json'), 'utf8'));

const defaultStyle = 'vega';
// Each style's metadata and the fonts shadcn/ui pairs it with: the body font (sans), the heading font when it differs,
// and the Google Fonts families that load them.
const fonts = {
    inter: { name: 'Inter', stack: 'Inter, ui-sans-serif, system-ui, sans-serif', google: 'Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900' },
    geist: { name: 'Geist', stack: 'Geist, ui-sans-serif, system-ui, sans-serif', google: 'Geist:wght@100..900' },
    figtree: { name: 'Figtree', stack: 'Figtree, ui-sans-serif, system-ui, sans-serif', google: 'Figtree:ital,wght@0,300..900;1,300..900' },
    jetbrains: { name: 'JetBrains Mono', stack: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace', google: 'JetBrains+Mono:ital,wght@0,100..800;1,100..800' },
    noto: { name: 'Noto Sans', stack: '"Noto Sans", ui-sans-serif, system-ui, sans-serif', google: 'Noto+Sans:ital,wght@0,100..900;1,100..900' },
    playfair: { name: 'Playfair Display', stack: '"Playfair Display", ui-serif, Georgia, serif', google: 'Playfair+Display:ital,wght@0,400..900;1,400..900' },
};
const styleInfo = {
    vega: { title: 'Vega', description: 'clean, neutral and familiar', sans: fonts.inter },
    nova: { title: 'Nova', description: 'reduced padding and margins', sans: fonts.geist },
    maia: { title: 'Maia', description: 'rounded, with generous spacing', sans: fonts.figtree },
    lyra: { title: 'Lyra', description: 'boxy and sharp, for mono fonts', sans: fonts.jetbrains },
    mira: { title: 'Mira', description: 'made for compact interfaces', sans: fonts.inter },
    luma: { title: 'Luma', description: 'fluid, luminous and soft', sans: fonts.inter },
    rhea: { title: 'Rhea', description: 'like Luma, but compact', sans: fonts.inter },
    sera: { title: 'Sera', description: 'editorial and typographic', sans: fonts.noto, heading: fonts.playfair },
};
const fontDescription = info => info.heading ? `${info.sans.name} font, with ${info.heading.name} headings` : `${info.sans.name} font`;

const missing = new Set();
const isHook = token => token.startsWith('cn-');
const join = (...parts) => parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();

// Replaces whole words (a-z runs), so "primary" also changes "primary-foreground" and "var(--primary)".
function replaceWords(classes, replace) {
    let result = classes;
    const entries = Object.entries(replace);
    entries.forEach(([from], i) => {
        result = result.replace(new RegExp(`(?<![a-z])${from}(?![a-z])`, 'g'), `\u0000${i}\u0000`);
    });
    entries.forEach(([, to], i) => {
        result = result.split(`\u0000${i}\u0000`).join(to);
    });
    return result;
}

// Hooks for shadcn's opt-in options, which its registry keeps only when the option is chosen: the translucent menu
// (cn-menu-translucent, with cn-menu-target marking the elements it applies to). RizzyUI renders the defaults.
const optionalHooks = new Set(['cn-menu-target', 'cn-menu-translucent']);

// cn-font-heading marks headings, which shadcn/ui sets in its heading font: RizzyUI's font-heading utility, the
// theme's FontHeading or, when that is unset, its sans font.
const headingHook = 'cn-font-heading';

const usedHooks = new Set();

function hook(name, style) {
    usedHooks.add(name);
    if (optionalHooks.has(name)) return '';
    if (name === headingHook) return 'font-heading';
    const classes = reference.styles[style][name];
    if (classes === undefined) {
        missing.add(`${style}:${name}`);
        return '';
    }
    return classes;
}

// The utility a class applies, without its variants: "rounded-md" for "dark:focus-visible:rounded-md".
function utilityOf(token) {
    let depth = 0;
    let start = 0;
    for (let i = 0; i < token.length; i++) {
        const c = token[i];
        if (c === '[' || c === '(') depth++;
        else if (c === ']' || c === ')') depth--;
        else if (c === ':' && depth === 0) start = i + 1;
    }
    return token.slice(start).replace(/^[!-]/, '');
}

// Keeps the classes whose utility starts with one of the prefixes ('rounded', 'shadow', 'ring'), with their variants.
const keepUtilities = (classes, prefixes) =>
    classes.split(' ').filter(t => t && prefixes.some(p => utilityOf(t).startsWith(p))).join(' ');

// A spec resolves to { structure, style }: the classes every style shares, and the style's own.
//   'cn-x'                       a hook: the style's classes for it
//   { literal: 'cn-x' }          shadcn's class string for an element: its classes are structure, its hooks style
//   { structure: '...' }         RizzyUI's own structural classes
//   { classes: '...' }           literal style classes
//   { from, keep, drop, replace, add }
//                                style classes derived from another spec. keep: only the utilities that start with these
//                                prefixes; drop: not the classes that contain these texts; then replace words, add classes
//   [spec, ...]                  the specs joined
function resolve(spec, style) {
    if (spec == null) return { structure: '', style: '' };
    if (typeof spec === 'string') {
        if (!isHook(spec)) throw new Error(`"${spec}" is not a hook: use { classes } or { structure }.`);
        return { structure: '', style: hook(spec, style) };
    }
    if (Array.isArray(spec)) {
        const parts = spec.map(s => resolve(s, style));
        return { structure: join(...parts.map(p => p.structure)), style: join(...parts.map(p => p.style)) };
    }
    if ('literal' in spec) {
        const literal = reference.literals[spec.literal];
        if (literal === undefined) throw new Error(`shadcn-reference.json has no class string ${spec.literal}`);
        const tokens = literal.split(' ').filter(Boolean);
        return {
            structure: join(tokens.filter(t => !isHook(t)).join(' '), spec.add),
            style: join(...tokens.filter(isHook).map(t => hook(t, style))),
        };
    }
    if ('structure' in spec) return { structure: spec.structure, style: '' };
    if ('classes' in spec) return { structure: '', style: spec.classes };
    if ('from' in spec) {
        const from = resolve(spec.from, style);
        const filter = classes => {
            const kept = spec.keep ? keepUtilities(classes, spec.keep) : classes;
            return spec.drop ? kept.split(' ').filter(t => !spec.drop.some(d => t.includes(d))).join(' ') : kept;
        };
        const kept = filter(from.style);
        return {
            structure: spec.keep || spec.drop ? filter(from.structure) : from.structure,
            style: join(spec.replace ? replaceWords(kept, spec.replace) : kept, spec.add),
        };
    }
    throw new Error(`Unknown spec ${JSON.stringify(spec)}`);
}

// The keys and extra classes the parity test expects for a spec, or null when it is derived from shadcn
// (RizzyUI's extra colors and sizes) and has no shadcn counterpart to compare with.
function expectation(spec) {
    if (spec == null) return { keys: [], extra: '' };
    // hook: marks the hook alone, as distinct from the class string of the element it starts.
    if (typeof spec === 'string') return { keys: [`hook:${spec}`], extra: '' };
    if (Array.isArray(spec)) {
        const parts = spec.map(expectation);
        if (parts.some(p => p === null)) return null;
        return { keys: parts.flatMap(p => p.keys), extra: join(...parts.map(p => p.extra)) };
    }
    if ('literal' in spec) return { keys: [spec.literal], extra: spec.add ?? '' };
    if ('structure' in spec) return { keys: [], extra: spec.structure };
    if ('classes' in spec) return { keys: [], extra: spec.classes };
    return null;
}

const isSlotMap = value => value && typeof value === 'object' && !Array.isArray(value) && 'slots' in value;
const slotSpecs = (entry, value) => isSlotMap(value) ? value.slots : { [entry.baseSlot ?? 'Base']: value };

const literal = classes => `"${classes.trim().replace(/\s+/g, ' ').replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const variantKey = (type, key) => type === 'string' ? `["${key}"]` : type === 'bool' ? `[${key}]` : `[${type}.${key}]`;

// The C# arguments for one part ('structure' or 'style') of an entry in a style.
function descriptorArguments(entry, part, style, pad) {
    // pad is the indentation of each argument; blocks open at pad and their entries sit 4 deeper.
    const args = [];
    const pick = spec => resolve(spec, style)[part];
    const slotAssignments = (specs, indent) => Object.entries(specs)
        .map(([slot, spec]) => [slot, pick(spec)])
        .filter(([, classes]) => classes)
        .map(([slot, classes]) => `${indent}[s => s.${slot}] = ${literal(classes)}`);

    const base = pick(entry.base);
    if (base) args.push(`@base: ${literal(base)}`);

    if (entry.slotSpecs) {
        const slots = slotAssignments(entry.slotSpecs, `${pad}    `);
        if (slots.length) args.push(`slots: new()\n${pad}{\n${slots.join(',\n')}\n${pad}}`);
    }

    const variants = (entry.variants ?? []).map(variant => {
        const values = Object.entries(variant.values).flatMap(([key, value]) => {
            if (isSlotMap(value)) {
                const slots = Object.entries(value.slots).map(([slot, spec]) => [slot, pick(spec)]).filter(([, c]) => c);
                return slots.length
                    ? [`${pad}        ${variantKey(variant.type, key)} = new() { ${slots.map(([slot, c]) => `[s => s.${slot}] = ${literal(c)}`).join(', ')} }`]
                    : [];
            }
            const classes = pick(value);
            return classes ? [`${pad}        ${variantKey(variant.type, key)} = ${literal(classes)}`] : [];
        });
        return values.length
            ? `${pad}    [${variant.accessor}] = new Variant<${variant.type}, ${entry.slots}>\n${pad}    {\n${values.join(',\n')}\n${pad}    }`
            : null;
    }).filter(Boolean);
    if (variants.length) args.push(`variants: new()\n${pad}{\n${variants.join(',\n')}\n${pad}}`);

    const compounds = (entry.compounds ?? []).map(compound => {
        const value = compound.value;
        if (isSlotMap(value)) {
            const slots = Object.entries(value.slots).map(([slot, spec]) => [slot, pick(spec)]).filter(([, c]) => c);
            return slots.length ? `${pad}    new(${compound.when}) { ${slots.map(([slot, c]) => `[s => s.${slot}] = ${literal(c)}`).join(', ')} }` : null;
        }
        const classes = pick(value);
        return classes ? `${pad}    new(${compound.when}) { Class = ${literal(classes)} }` : null;
    }).filter(Boolean);
    if (compounds.length) args.push(`compoundVariants:\n${pad}[\n${compounds.join(',\n')}\n${pad}]`);

    if (entry.overrides) {
        const overrides = slotAssignments(entry.overrides, `${pad}    `);
        if (overrides.length) args.push(`overrides: new()\n${pad}{\n${overrides.join(',\n')}\n${pad}}`);
    }

    return args;
}

const header = [
    '// <auto-generated>',
    '// Generated by tools/shadcn-reference/generate-styles.mjs from shadcn/ui (MIT License), commit',
    `// ${reference.commit} (${reference.date}). Do not edit: change the mapping and run the generator.`,
    '// </auto-generated>',
    '',
];

function writeFile(relative, content) {
    const file = path.join(repoRoot, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content.replace(/\r?\n/g, '\r\n'));
}

const descriptorType = entry => `TvDescriptor<${entry.owner}, ${entry.slots}>`;
const structureRef = entry => entry.structureRef ?? `${entry.type}.StructureDescriptor`;
const newDescriptor = (args, pad) => args.length ? `new(\n${pad}${args.join(`,\n${pad}`)})` : 'new()';

// The default layer: StructureDescriptor and DefaultDescriptor in each component's partial class, in that order
// so that static initialization sees the structure first. Entries that share a file are written together.
const files = new Map();
for (const entry of mapping) {
    if (!files.has(entry.file)) files.set(entry.file, []);
    files.get(entry.file).push(entry);
}
for (const [file, entries] of files) {
    const declaration = entries[0].declaration;
    const members = entries.map(entry => {
        const structure = descriptorArguments(entry, 'structure', defaultStyle, '        ');
        const style = descriptorArguments(entry, 'style', defaultStyle, '        ');
        const prefix = entry.memberPrefix ?? '';
        const lines = [];
        if (!entry.handWrittenStructure) {
            lines.push(
                '    /// <summary>',
                `    /// The structure of ${entry.description ?? entry.property}: the layout and behavior classes every style shares. A`,
                `    /// theme style extends it with its own look, as <see cref="${prefix}DefaultDescriptor"/> does with the default style.`,
                '    /// </summary>',
                `    public static readonly ${descriptorType(entry)} ${prefix}StructureDescriptor = ${newDescriptor(structure, '        ')};`,
                '');
        } else if (structure.length) {
            throw new Error(`${entry.property}: a hand-written structure cannot take generated structure classes.`);
        }
        lines.push(
            '    /// <summary>',
            `    /// The default styling for ${entry.description ?? entry.property}: <see cref="${prefix}StructureDescriptor"/> with the default`,
            '    /// (shadcn/ui Vega) style. Themes use it as the base definition, and it can be overridden.',
            '    /// </summary>',
            `    public static readonly ${descriptorType(entry)} ${prefix}DefaultDescriptor = ${newDescriptor([`extends: ${prefix}StructureDescriptor`, ...style], '        ')};`);
        return lines.join('\n');
    });
    writeFile(file, [...header, 'using RizzyUI.Variants;', '', 'namespace RizzyUI;', '', declaration, '{', members.join('\n\n'), '}', ''].join('\n'));
}

// Every style, Vega (which restores the defaults) included: RzStyles.<Name>.
for (const style of Object.keys(reference.styles)) {
    const info = styleInfo[style];
    if (!info) throw new Error(`No styleInfo for ${style}: add its title, description and fonts.`);
    const assignments = mapping.map(entry => {
        if (style === defaultStyle) return `        theme.${entry.property} = ${entry.defaultRef ?? `${entry.type}.DefaultDescriptor`};`;
        const args = descriptorArguments(entry, 'style', style, '            ');
        return `        theme.${entry.property} = ${newDescriptor([`extends: ${structureRef(entry)}`, ...args], '            ')};`;
    });
    const isDefault = style === defaultStyle;
    const body = [
        ...header,
        'using RizzyUI.Variants;',
        '',
        'namespace RizzyUI;',
        '',
        'public static partial class RzStyles',
        '{',
        '    /// <summary>',
        `    /// The ${info.title} style from shadcn/ui: ${info.description}. It changes how components look, not their colors,`,
        '    /// so it works with any theme.',
        '    /// </summary>',
        '    /// <example>',
        `    /// <code>config.DefaultTheme = RzTheme.VercelTheme.With(RzStyles.${info.title});</code>`,
        '    /// </example>',
        '    /// <remarks>',
        isDefault
            ? `    /// ${info.title} is RizzyUI's default style: applying it restores the default look of the components shadcn/ui styles.`
            : `    /// Its classes are not in the main RizzyUI safelist: import <c>rizzyui-style-${style}.css</c> after <c>rizzyui-plugin.css</c>`,
        isDefault ? null : '    /// so that Tailwind generates them.',
        `    /// shadcn/ui pairs it with the ${fontDescription(info)}: apply <see cref="Fonts.${info.title}"/> and link`,
        `    /// <c>css/fonts/rizzyui-font-${style}.css</c> to use them.`,
        '    /// </remarks>',
        '    /// <param name="theme">The theme to change.</param>',
        `    public static void ${info.title}(RzTheme theme)`,
        '    {',
        '        ArgumentNullException.ThrowIfNull(theme);',
        '',
        assignments.join(isDefault ? '\n' : '\n\n'),
        '',
        `        ${info.title}Extras(theme);`,
        '    }',
        '',
        `    // Hand-written additions to the style, in RzStyles.${info.title}.cs when there are any.`,
        `    static partial void ${info.title}Extras(RzTheme theme);`,
        '}',
        '',
    ].filter(line => line !== null).join('\n');
    writeFile(`src/RizzyUI/Styles/${info.title}/RzStyles.${info.title}.g.cs`, body);
}

// RzStyles.Fonts: per style, the fonts shadcn/ui pairs it with, and a stylesheet that loads them from Google Fonts.
{
    const methods = Object.entries(styleInfo).map(([style, info]) => [
        '        /// <summary>',
        `        /// Sets the theme's fonts to the ones shadcn/ui pairs with <see cref="RzStyles.${info.title}"/>: the ${fontDescription(info)}.`,
        `        /// The page loads them: link <c>_content/RizzyUI/css/fonts/rizzyui-font-${style}.css</c>, or self-host them.`,
        '        /// </summary>',
        '        /// <param name="theme">The theme to change.</param>',
        `        public static void ${info.title}(RzTheme theme)`,
        '        {',
        '            ArgumentNullException.ThrowIfNull(theme);',
        `            theme.FontSans = ${literal(info.sans.stack)};`,
        info.heading ? `            theme.FontHeading = ${literal(info.heading.stack)};` : '            theme.FontHeading = null;',
        '        }',
    ].join('\n'));
    writeFile('src/RizzyUI/Styles/RzStyles.Fonts.g.cs', [
        ...header,
        'namespace RizzyUI;',
        '',
        'public static partial class RzStyles',
        '{',
        '    /// <summary>',
        "    /// The fonts shadcn/ui pairs with each style, applied with <see cref=\"RzTheme.With(System.Action{RzTheme})\"/> after the",
        '    /// style: <c>RzTheme.VercelTheme.With(RzStyles.Lyra).With(RzStyles.Fonts.Lyra)</c>. They set the theme\'s',
        '    /// <see cref="RzTheme.FontSans"/> and <see cref="RzTheme.FontHeading"/>; the page loads the fonts.',
        '    /// </summary>',
        '    public static class Fonts',
        '    {',
        methods.join('\n\n'),
        '    }',
        '}',
        '',
    ].join('\n'));
    for (const [style, info] of Object.entries(styleInfo)) {
        const families = [info.sans, info.heading].filter(Boolean).map(font => `family=${font.google}`).join('&');
        const file = path.join(repoRoot, `packages/rizzyui/src/css/fonts/rizzyui-font-${style}.css`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, [
            `/* The fonts shadcn/ui pairs with the ${info.title} style (RzStyles.Fonts.${info.title}): the ${fontDescription(info)}, from Google Fonts. */`,
            `@import url("https://fonts.googleapis.com/css2?${families}&display=swap");`,
            '',
        ].join('\n'));
    }
}

// Style coverage: per shadcn/ui component, its hooks and which of them RizzyUI's descriptors use. The tests check the
// unmapped ones against src/RizzyUI.Tests/Parity/unported-hooks.txt, and the docs gallery shows the table.
{
    const components = ['accordion', 'alert-dialog', 'alert', 'aspect-ratio', 'attachment', 'avatar', 'badge', 'breadcrumb',
        'bubble', 'button-group', 'button', 'calendar', 'card', 'carousel', 'chart', 'checkbox', 'code-block', 'collapsible',
        'combobox', 'command', 'context-menu', 'dialog', 'direction', 'drawer', 'dropdown-menu', 'empty', 'field', 'hover-card',
        'input-group', 'input-otp', 'input', 'item', 'kbd', 'label', 'marker', 'menubar', 'message-scroller', 'message',
        'native-select', 'navigation-menu', 'pagination', 'popover', 'progress', 'questionnaire', 'radio-group', 'resizable',
        'scroll-area', 'select', 'separator', 'sheet', 'sidebar', 'skeleton', 'slider', 'sonner', 'spinner', 'switch', 'table',
        'tabs', 'textarea', 'toggle-group', 'toggle', 'tooltip', 'trace'];
    const byLength = [...components].sort((a, b) => b.length - a.length);
    const componentOf = name => byLength.find(c => name === `cn-${c}` || name.startsWith(`cn-${c}-`)) ?? 'other';
    const hooks = new Set();
    for (const styleHooks of Object.values(reference.styles)) for (const name of Object.keys(styleHooks)) hooks.add(name);
    for (const name of optionalHooks) hooks.delete(name);
    // Hooks no Radix component uses belong to shadcn/ui's other bases (React Aria, Base UI): RizzyUI follows Radix.
    const radixHooks = new Set(Object.values(reference.literals).flatMap(classes => classes.split(/\s+/)).filter(isHook));
    for (const name of [...hooks]) if (!radixHooks.has(name)) hooks.delete(name);
    const coverage = {};
    for (const name of [...hooks].sort()) {
        const entry = coverage[componentOf(name)] ??= { hooks: 0, mapped: [], unmapped: [] };
        entry.hooks++;
        (usedHooks.has(name) ? entry.mapped : entry.unmapped).push(name);
    }
    const sorted = Object.fromEntries(Object.entries(coverage).sort(([a], [b]) => a.localeCompare(b)));
    fs.writeFileSync(path.join(repoRoot, 'src/RizzyUI.Tests/Parity/style-coverage.json'), JSON.stringify(sorted, null, 2) + '\n');
    const mappedCount = Object.values(sorted).reduce((n, c) => n + c.mapped.length, 0);
    console.log(`coverage: ${mappedCount} of ${hooks.size} hooks mapped`);

    const rows = Object.entries(sorted).map(([name, c]) => `        new(${literal(name)}, ${c.hooks}, ${c.mapped.length}),`);
    writeFile('src/RizzyUI.Docs/Components/Pages/StyleCoverage.g.cs', [
        ...header,
        'namespace RizzyUI.Docs.Components.Pages;',
        '',
        '/// <summary>How many of each shadcn/ui component\'s style hooks RizzyUI\'s descriptors use.</summary>',
        'public static class StyleCoverage',
        '{',
        '    /// <summary>A shadcn/ui component, its style hooks and how many RizzyUI maps.</summary>',
        '    public sealed record Entry(string Component, int Hooks, int Mapped);',
        '',
        '    /// <summary>Every shadcn/ui component with style hooks, by name.</summary>',
        '    public static readonly IReadOnlyList<Entry> Components =',
        '    [',
        ...rows,
        '    ];',
        '}',
        '',
    ].join('\n'));
}

// The parity manifest: for each descriptor, the shadcn class strings each slot should match for each variant value.
const stringValues = set => set && Object.fromEntries(Object.entries(set).map(([k, v]) => [k, String(v)]));
const accessorProperty = accessor => accessor.match(/\)\s*\w+\)\.(\w+)\s*$/)?.[1] ?? accessor.match(/\.(\w+)\s*$/)?.[1];
const manifest = mapping.filter(entry => !entry.skipParity).map(entry => {
    const slots = Object.fromEntries(Object.entries({ [entry.baseSlot ?? 'Base']: entry.base, ...(entry.slotSpecs ?? {}) })
        .map(([slot, spec]) => [slot, expectation(spec)]));
    const variants = (entry.variants ?? []).map(variant => ({
        property: variant.property ?? accessorProperty(variant.accessor),
        values: Object.fromEntries(Object.entries(variant.values).map(([key, value]) => [key, {
            set: stringValues(variant.set?.[key] ?? (variant.param ? { [variant.param]: key } : null)),
            slots: Object.fromEntries(Object.entries(slotSpecs(entry, value)).map(([slot, spec]) => [slot, expectation(spec)])),
        }])),
    }));
    // The test renders the descriptor with an instance of the component; parity names it when the descriptor's
    // owner is a styles class, or the theme property to check when another one derives from this.
    const parity = entry.parity ?? {};
    return {
        property: parity.property ?? entry.property,
        type: parity.type ?? `RizzyUI.${entry.type}`,
        typeArguments: parity.typeArguments ?? [],
        slotsType: parity.slotsType ?? `RizzyUI.${entry.slots.replace(/\./g, '+')}`,
        setup: stringValues(entry.paritySetup ?? {}),
        slots,
        variants,
    };
});
fs.writeFileSync(path.join(repoRoot, 'src/RizzyUI.Tests/Parity/parity-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

console.log(`${mapping.length} descriptors, ${Object.keys(reference.styles).length} styles`);
// Hooks no style defines (cn-font-heading, cn-card-action) only mark elements; report the ones some styles define.
const definedSomewhere = name => Object.values(reference.styles).some(classes => name in classes);
const notable = [...missing].filter(m => definedSomewhere(m.slice(m.indexOf(':') + 1)));
if (notable.length) console.log(`hooks a style doesn't define (left empty): ${notable.sort().join(', ')}`);
