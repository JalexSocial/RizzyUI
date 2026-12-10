// Generates RizzyUI's style layers from shadcn-reference.json and the mapping (see mapping/index.mjs):
//   - each mapped component's CreateDefaultDescriptor (shadcn Vega), in a .Default.g.cs partial next to it
//   - src/RizzyUI/Styles/<Name>/RzStyles.<Name>.g.cs for every other shadcn style
// Usage: node tools/shadcn-reference/generate-styles.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mapping from './mapping/index.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../..');
const reference = JSON.parse(fs.readFileSync(path.join(repoRoot, 'src/RizzyUI.Tests/Parity/shadcn-reference.json'), 'utf8'));

const defaultStyle = 'vega';
const styleInfo = {
    vega: { title: 'Vega', description: 'clean, neutral and familiar', font: 'Inter' },
    nova: { title: 'Nova', description: 'reduced padding and margins', font: 'Geist' },
    maia: { title: 'Maia', description: 'rounded, with generous spacing', font: 'Figtree' },
    lyra: { title: 'Lyra', description: 'boxy and sharp, for mono fonts', font: 'JetBrains Mono' },
    mira: { title: 'Mira', description: 'made for compact interfaces', font: 'Inter' },
    luma: { title: 'Luma', description: 'fluid, luminous and soft', font: 'Inter' },
    rhea: { title: 'Rhea', description: 'like Luma, but compact', font: 'Inter' },
    sera: { title: 'Sera', description: 'editorial and typographic', font: 'Noto Sans, with Playfair Display headings' },
};

const missing = new Set();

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

function resolve(spec, style) {
    if (spec == null) return '';
    if (typeof spec === 'string') {
        const classes = reference.styles[style][spec];
        if (classes === undefined) {
            missing.add(`${style}:${spec}`);
            return '';
        }
        return classes;
    }
    if (Array.isArray(spec)) return spec.map(s => resolve(s, style)).filter(Boolean).join(' ');
    if ('classes' in spec) return spec.classes;
    if ('from' in spec) {
        let classes = resolve(spec.from, style);
        if (spec.replace) classes = replaceWords(classes, spec.replace);
        return [classes, spec.add].filter(Boolean).join(' ');
    }
    throw new Error(`Unknown spec ${JSON.stringify(spec)}`);
}

const literal = classes => `"${classes.trim().replace(/\s+/g, ' ').replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

function slotValue(value, style, indent) {
    if (value && typeof value === 'object' && !Array.isArray(value) && 'slots' in value) {
        const entries = Object.entries(value.slots)
            .map(([slot, spec]) => [slot, resolve(spec, style)])
            .filter(([, classes]) => classes);
        return `new() { ${entries.map(([slot, classes]) => `[s => s.${slot}] = ${literal(classes)}`).join(', ')} }`;
    }
    return literal(resolve(value, style));
}

const variantKey = (type, key) => type === 'string' ? `["${key}"]` : type === 'bool' ? `[${key}]` : `[${type}.${key}]`;

// The C# arguments after extends: for one entry in one style.
function descriptorArguments(entry, style, pad) {
    const args = [];
    const base = resolve(entry.base, style);
    if (base) args.push(`@base: ${literal(base)}`);

    if (entry.slots) {
        const slots = Object.entries(entry.slots).map(([slot, spec]) => [slot, resolve(spec, style)]).filter(([, c]) => c);
        if (slots.length) {
            args.push(`slots: new()\n${pad}{\n${slots.map(([slot, c]) => `${pad}    [s => s.${slot}] = ${literal(c)}`).join(',\n')}\n${pad}}`);
        }
    }

    if (entry.variants?.length) {
        const variants = entry.variants.map(variant => {
            const values = Object.entries(variant.values)
                .map(([key, value]) => `${pad}        ${variantKey(variant.type, key)} = ${slotValue(value, style)}`);
            return `${pad}    [${variant.accessor}] = new Variant<${variant.type}, ${entry.slotsName}>\n${pad}    {\n${values.join(',\n')}\n${pad}    }`;
        });
        args.push(`variants: new()\n${pad}{\n${variants.join(',\n')}\n${pad}}`);
    }

    if (entry.compounds?.length) {
        const compounds = entry.compounds.map(compound => {
            const value = compound.value;
            if (value && typeof value === 'object' && !Array.isArray(value) && 'slots' in value) {
                const entries = Object.entries(value.slots).map(([slot, spec]) => `[s => s.${slot}] = ${literal(resolve(spec, style))}`);
                return `${pad}    new(${compound.when}) { ${entries.join(', ')} }`;
            }
            return `${pad}    new(${compound.when}) { Class = ${literal(resolve(value, style))} }`;
        });
        args.push(`compoundVariants:\n${pad}[\n${compounds.join(',\n')}\n${pad}]`);
    }

    if (entry.overrides) {
        const overrides = Object.entries(entry.overrides).map(([slot, spec]) => [slot, resolve(spec, style)]).filter(([, c]) => c);
        if (overrides.length) {
            args.push(`overrides: new()\n${pad}{\n${overrides.map(([slot, c]) => `${pad}    [s => s.${slot}] = ${literal(c)}`).join(',\n')}\n${pad}}`);
        }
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
    fs.writeFileSync(file, content.replace(/\n/g, '\r\n'));
}

for (const entry of mapping) {
    entry.slotsName = entry.slots;
}

// Default layer: a CreateDefaultDescriptor method in each component's partial class.
for (const entry of mapping) {
    const args = descriptorArguments({ ...entry, slots: entry.slotSpecs }, defaultStyle, '            ');
    const body = [
        ...header,
        'using RizzyUI.Variants;',
        '',
        'namespace RizzyUI;',
        '',
        `${entry.declaration}`,
        '{',
        `    // The default (shadcn/ui ${styleInfo[defaultStyle].title}) style on the structure descriptor.`,
        `    private static TvDescriptor<${entry.owner}, ${entry.slots}> CreateDefaultDescriptor(ITvDescriptor structure) => new(`,
        `        ${['extends: structure', ...args].join(',\n        ').replace(/\n {12}/g, '\n        ')}`,
        '    );',
        '}',
        '',
    ].join('\n');
    writeFile(entry.file, body);
}

// Every other style: RzStyles.<Name>.
for (const style of Object.keys(reference.styles).filter(s => s !== defaultStyle)) {
    const info = styleInfo[style] ?? { title: style[0].toUpperCase() + style.slice(1), description: '', font: '' };
    const assignments = mapping.map(entry => {
        const args = descriptorArguments({ ...entry, slots: entry.slotSpecs }, style, '            ');
        return `        theme.${entry.property} = new(\n            ${['extends: ' + entry.type + '.StructureDescriptor', ...args].join(',\n            ')});`;
    });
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
        `    /// shadcn/ui pairs it with the ${info.font} font. Its classes are not in the main RizzyUI safelist: import`,
        `    /// <c>rizzyui-style-${style}.css</c> after <c>rizzyui-plugin.css</c> so that Tailwind generates them.`,
        '    /// </remarks>',
        '    /// <param name="theme">The theme to change.</param>',
        `    public static void ${info.title}(RzTheme theme)`,
        '    {',
        '        ArgumentNullException.ThrowIfNull(theme);',
        '',
        assignments.join('\n\n'),
        '',
        `        ${info.title}Extras(theme);`,
        '    }',
        '',
        `    // Hand-written additions to the style, in RzStyles.${info.title}.cs when there are any.`,
        `    static partial void ${info.title}Extras(RzTheme theme);`,
        '}',
        '',
    ].join('\n');
    writeFile(`src/RizzyUI/Styles/${info.title}/RzStyles.${info.title}.g.cs`, body);
}

console.log(`${mapping.length} descriptors, ${Object.keys(reference.styles).length} styles`);
if (missing.size) console.log(`hooks a style doesn't define (left empty): ${[...missing].sort().join(', ')}`);
