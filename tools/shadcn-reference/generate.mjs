// Generates shadcn-reference.json, the reference for the shadcn parity tests (src/RizzyUI.Tests/Parity).
//
// shadcn/ui v4 components write each element's classes as one string: structural classes plus cn-* hooks, for
// example "cn-button group/button inline-flex ...". Each style's CSS fills the hooks in:
// .style-lyra { .cn-button { @apply rounded-none text-xs ...; } }. An element's classes in a style are its string
// with every hook replaced by the style's classes, merged with tailwind-merge, which is what the shadcn CLI installs.
//
// Usage: node tools/shadcn-reference/generate.mjs <path to a shadcn-ui/ui checkout> [output file]
// The checkout needs apps/v4/registry/bases/radix/ui and apps/v4/registry/styles.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../..');
const require = createRequire(path.join(repoRoot, 'packages/rizzyui/package.json'));
const postcss = require('postcss');

const [checkout, outputArg] = process.argv.slice(2);
if (!checkout) {
    console.error('Usage: node tools/shadcn-reference/generate.mjs <shadcn checkout> [output]');
    process.exit(1);
}

const registry = path.join(checkout, 'apps/v4/registry');
const uiRoot = path.join(registry, 'bases/radix/ui');
const stylesRoot = path.join(registry, 'styles');
const output = outputArg ?? path.join(repoRoot, 'src/RizzyUI.Tests/Parity/shadcn-reference.json');

const hook = /^cn-[a-z0-9-]+$/;
const tokens = text => text.split(/\s+/).filter(Boolean);

// Every string literal in the component sources that contains a hook, keyed by its first hook.
function readLiterals() {
    const literals = {};
    const conflicts = [];
    for (const file of fs.readdirSync(uiRoot).filter(f => f.endsWith('.tsx')).sort()) {
        const source = fs.readFileSync(path.join(uiRoot, file), 'utf8');
        for (const match of source.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) {
            const classes = tokens(match[1]);
            const key = classes.find(token => hook.test(token));
            if (!key) continue;
            const value = classes.join(' ');
            const name = file.replace(/\.tsx$/, '');
            if (!literals[key] || literals[key].classes === value) {
                literals[key] = { file: name, classes: value };
                continue;
            }
            // The same first hook with other classes, such as a shared helper hook: keep it under key@file.
            let alternate = `${key}@${name}`;
            for (let n = 2; literals[alternate] && literals[alternate].classes !== value; n++) alternate = `${key}@${name}#${n}`;
            literals[alternate] = { file: name, classes: value };
            conflicts.push(alternate);
        }
    }
    return { literals, conflicts };
}

// Each style's hook classes: .style-<name> { .cn-x { @apply ...; } }.
function readStyle(file) {
    const result = {};
    postcss.parse(fs.readFileSync(file, 'utf8')).walkAtRules('apply', rule => {
        const parent = rule.parent;
        if (parent?.type !== 'rule') return;
        for (const selector of parent.selectors) {
            const key = selector.trim().replace(/^\./, '');
            if (!hook.test(key)) continue;
            result[key] = result[key] ? `${result[key]} ${rule.params.trim()}` : rule.params.trim();
        }
    });
    return result;
}

function gitCommit(dir) {
    try {
        return execFileSync('git', ['-C', dir, 'log', '-1', '--format=%H %cs'], { encoding: 'utf8' }).trim();
    } catch {
        return 'unknown';
    }
}

const { literals, conflicts } = readLiterals();
const styles = {};
for (const file of fs.readdirSync(stylesRoot).filter(f => /^style-[a-z]+\.css$/.test(f)).sort()) {
    styles[file.replace(/^style-|\.css$/g, '')] = readStyle(path.join(stylesRoot, file));
}

const [commit, date] = gitCommit(checkout).split(' ');
const reference = {
    source: 'https://github.com/shadcn-ui/ui (apps/v4/registry, radix base), MIT License',
    commit,
    date,
    literals: Object.fromEntries(Object.entries(literals).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, v.classes])),
    styles,
};

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(reference, null, 1) + '\n');
console.log(`${Object.keys(literals).length} literals, ${Object.keys(styles).length} styles -> ${path.relative(repoRoot, output)}`);
if (conflicts.length) console.log(`  repeated first hooks, kept as key@file: ${[...new Set(conflicts)].join(', ')}`);
