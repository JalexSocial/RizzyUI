import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Alpine merges a component's data with every enclosing x-data scope, and writes a field the data
// does not declare to the outermost of them. Two instances on one page then share that field: every
// docs preview shared one resize callback, so only the last preview was resized. Each component
// must declare, in the object its factory returns, every field it assigns with `this.x = ...`.

// Fields a component writes to an enclosing component's scope on purpose.
const intendedParentWrites = {
  'accordionItem.js default': ['selected'], // the parent rzAccordion's selected section
};

const componentsDir = join(dirname(fileURLToPath(import.meta.url)), '..');

test('every component declares the fields it assigns', async () => {
  const added = [];
  if (!('window' in globalThis)) { globalThis.window = globalThis; added.push('window'); }
  if (!('document' in globalThis)) {
    globalThis.document = { addEventListener() {}, removeEventListener() {}, querySelector() { return null; } };
    added.push('document');
  }

  const problems = [];
  let checked = 0;
  try {
    for (const file of readdirSync(componentsDir).filter(f => f.endsWith('.js'))) {
      const module = await import(pathToFileURL(join(componentsDir, file)));
      for (const [name, factory] of Object.entries(module)) {
        if (typeof factory !== 'function') continue;
        let data;
        try { data = factory(); } catch { continue; }
        if (!data || typeof data !== 'object' || Array.isArray(data)) continue;
        checked++;

        const declared = new Set(Object.keys(data));
        const allowed = new Set(intendedParentWrites[`${file} ${name}`] ?? []);
        const assigned = new Set([...factory.toString().matchAll(/\bthis\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)].map(m => m[1]));
        const missing = [...assigned].filter(field => !field.startsWith('$') && !declared.has(field) && !allowed.has(field));
        if (missing.length) problems.push(`${file} (${name}): ${missing.join(', ')}`);
      }
    }
  } finally {
    for (const key of added) delete globalThis[key];
  }

  assert.ok(checked > 50, `only ${checked} component factories were checked`);
  assert.deepEqual(problems, [], `declare these fields in the component's data:\n${problems.join('\n')}`);
});
