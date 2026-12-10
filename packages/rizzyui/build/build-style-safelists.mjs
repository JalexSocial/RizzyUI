import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { logStep, runPackageBin, ensureDir } from './utils.mjs';
import { packageRoot, srcCssRoot, distCssRoot, distJsRoot, rizzyStylesRoot } from './paths.mjs';

const require = createRequire(import.meta.url);
const postcss = require('postcss');
const selectorParser = require('postcss-selector-parser');

// Each folder under src/RizzyUI/Styles is one theme style (RzStyles.Lyra lives in Styles/Lyra). The core build leaves
// Styles/ out, so an app only generates a style's classes when it imports that style's stylesheet. This writes, per
// style, a safelist of the classes the style uses that the core safelist doesn't have, and a stylesheet that points
// Tailwind at it.

function classesIn(css) {
    const classes = new Set();
    const collect = selectorParser(selectors => selectors.walkClasses(node => classes.add(node.value)));
    postcss.parse(css).walkRules(rule => rule.selectors.forEach(selector => collect.processSync(selector)));
    return classes;
}

async function styleFolders() {
    try {
        const entries = await fs.readdir(rizzyStylesRoot, { withFileTypes: true });
        return entries.filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
}

async function buildStyleSafelist(folder, coreClasses, workDir) {
    const name = folder.toLowerCase();
    const source = path.relative(srcCssRoot, path.join(rizzyStylesRoot, folder)).split(path.sep).join('/');
    const input = path.join(srcCssRoot, `.style-${name}.tmp.css`);
    const output = path.join(workDir, `style-${name}.css`);

    // source(none) turns off automatic detection, so only the style's own folder is scanned.
    await fs.writeFile(input, [
        '@import "tailwindcss" source(none);',
        '@import "./rizzyui-theme.css" theme(static);',
        '@plugin "@tailwindcss/forms";',
        `@source "${source}/";`,
        '',
    ].join('\n'));

    try {
        await runPackageBin('@tailwindcss/cli', ['-i', input, '-o', output], { cwd: packageRoot });
    } finally {
        await fs.rm(input, { force: true });
    }

    const added = [...classesIn(await fs.readFile(output, 'utf8'))].filter(name => !coreClasses.has(name));

    await fs.writeFile(path.join(distJsRoot, `safelist-${name}.js`), `module.exports = ${JSON.stringify(added)};`, 'utf8');
    await fs.writeFile(path.join(distCssRoot, `rizzyui-style-${name}.css`), [
        `/* RizzyUI ${folder} style (RzStyles.${folder}): the Tailwind classes it uses beyond the core safelist.`,
        '   Import this after rizzyui-plugin.css in an app that uses the style. */',
        `@source "../js/safelist-${name}.js";`,
        '',
    ].join('\n'), 'utf8');

    console.log(`  ${folder}: ${added.length} classes beyond the core safelist`);
}

async function buildStyleSafelists() {
    const folders = await styleFolders();
    if (folders.length === 0) return;

    logStep('Generating per-style safelists...');
    const coreClasses = new Set(require(path.join(distJsRoot, 'safelist.js')));
    const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'rizzyui-styles-'));
    await ensureDir(distJsRoot);
    await ensureDir(distCssRoot);

    try {
        for (const folder of folders) {
            await buildStyleSafelist(folder, coreClasses, workDir);
        }
    } finally {
        await fs.rm(workDir, { recursive: true, force: true });
    }
}

await buildStyleSafelists();
