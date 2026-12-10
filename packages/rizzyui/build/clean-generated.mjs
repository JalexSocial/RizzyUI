import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    distRoot,
    distJsRoot,
    distCssRoot,
    downstreamWwwrootRoot,
    downstreamJsRoot,
    downstreamCssRoot,
    generatedJsEntryFiles,
    generatedCssFiles,
    generatedTopLevelFiles,
    generatedJsFolders,
} from './paths.mjs';
import fs from 'node:fs/promises';
import { logStep, removeIfExists } from './utils.mjs';

// Per-style outputs from build-style-safelists.mjs; their names depend on the styles, so they are matched by pattern.
const styleOutput = /^(safelist-[\w-]+\.js|rizzyui-style-[\w-]+\.css)$/;

async function styleOutputs(dir) {
    try {
        return (await fs.readdir(dir)).filter(file => styleOutput.test(file)).map(file => path.join(dir, file));
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
}

export async function cleanGenerated({ local = true, downstream = true } = {}) {
    const targets = [];

    if (local) {
        targets.push(...generatedTopLevelFiles.map(file => path.join(distRoot, file)));
        targets.push(...generatedJsEntryFiles.map(file => path.join(distJsRoot, file)));
        targets.push(...generatedCssFiles.map(file => path.join(distCssRoot, file)));
        targets.push(...generatedJsFolders.map(folder => path.join(distJsRoot, folder)));
    }

    if (downstream) {
        targets.push(...generatedTopLevelFiles.map(file => path.join(downstreamWwwrootRoot, file)));
        targets.push(...generatedJsEntryFiles.map(file => path.join(downstreamJsRoot, file)));
        targets.push(...generatedCssFiles.map(file => path.join(downstreamCssRoot, file)));
        targets.push(...generatedJsFolders.map(folder => path.join(downstreamJsRoot, folder)));
    }

    // The per-style safelists must go before the CSS build: Tailwind scans src/RizzyUI, so a previous build's
    // safelist-<style>.js would add its classes to rizzyui.css, and every build would differ from the last.
    if (local) targets.push(...await styleOutputs(distJsRoot), ...await styleOutputs(distCssRoot));
    if (downstream) targets.push(...await styleOutputs(downstreamJsRoot), ...await styleOutputs(downstreamCssRoot));

    for (const target of new Set(targets)) {
        await removeIfExists(target);
    }
}

const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectExecution) {
    logStep('Cleaning generated local and downstream assets...');
    await cleanGenerated({ local: true, downstream: true });
}
