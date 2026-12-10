// Screenshots each shadcn/ui style from the /styles gallery, in light and dark mode, into docs/images/styles.
// Start the docs first (dotnet run, http://localhost:5150 by default), then: npm run screenshots:styles
// Set DOCS_URL to use another address.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '../../../docs/images/styles');
const baseUrl = process.env.DOCS_URL ?? 'http://localhost:5150';

await fs.mkdir(outDir, { recursive: true });

// Playwright's own Chromium, or else an installed Chrome or Edge.
async function launch() {
    for (const channel of [undefined, 'chrome', 'msedge']) {
        try {
            return await chromium.launch(channel ? { channel } : {});
        } catch (error) {
            if (channel === 'msedge') throw error;
        }
    }
}

const browser = await launch();
try {
    for (const mode of ['light', 'dark']) {
        const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1, colorScheme: mode });
        await context.addInitScript(value => localStorage.setItem('darkMode', value), mode);
        const page = await context.newPage();
        await page.goto(`${baseUrl}/styles`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        for (const section of await page.locator('section[id^="style-"]').all()) {
            const style = (await section.getAttribute('id')).slice('style-'.length);
            const file = path.join(outDir, `${style}-${mode}.png`);
            await section.screenshot({ path: file, animations: 'disabled' });
            console.log(path.relative(process.cwd(), file));
        }
        await context.close();
    }
} finally {
    await browser.close();
}
