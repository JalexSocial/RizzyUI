const { chromium } = require(
  process.cwd() + "/src/RizzyUI.Docs/node_modules/playwright",
);
const fs = require("node:fs"),
  path = require("node:path");
const root = process.cwd();
async function main() {
  const browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true,
  });
  try {
    for (const mode of ["standard", "csp"]) {
      const page = await browser.newPage();
      page.setDefaultTimeout(8000);
      const issues = [];
      page.on("pageerror", (e) => issues.push(e.message));
      const shell = mode === "standard" ? "rizzyui.js" : "rizzyui-csp.js";
      function tabs(id, inside = "") {
        return (
          '<div id="' +
          id +
          '"><div x-data="rzTabs" data-alpine-root="' +
          id +
          '" x-load="eager"><div role="tablist" x-on:keydown="onListKeydown"><button role="tab" data-value="' +
          id +
          '-one">First</button><button role="tab" data-value="' +
          id +
          '-two">Second</button></div><div role="tabpanel">' +
          inside +
          "</div></div></div>"
        );
      }
      function dialog(id) {
        return (
          '<div id="' +
          id +
          '" x-data="rzModal" x-load="eager" data-modal-id="' +
          id +
          '" data-alpine-root="' +
          id +
          '"><template x-teleport="body"><div role="dialog" x-ref="rzModalPanel" x-show="modalOpen" tabindex="-1"></div></template></div>'
        );
      }
      let resolveAsset;
      const delayedAsset = new Promise((r) => (resolveAsset = r));
      const chart = (gen) =>
        '<section id="chartWrap"><div x-data="rzChart" x-load="eager" data-alpine-root="plot" data-config-id="cc" data-assets=\'["/asset.js"]\'><script type="application/json" id="cc">{"data":{"datasets":[]}}</script><canvas x-ref="canvas" data-gen="' +
        gen +
        '"></canvas></div></section>';
      const cb =
        '<div id="mod" x-data="auditmodule" x-load="eager" x-load-src="/audit-module.js"></div>';
      let releaseOld;
      const held = new Promise((r) => (releaseOld = r));
      const cmd =
        '<div id="cmd" x-data="rzCommand" data-alpine-root="cmd" x-load="eager" data-items-url="/items" data-server-filtering="true" data-fetch-trigger="on-open" data-template-id="tmpl"><template id="tmpl"></template></div>';
      const cal = (id, child = "") =>
        '<div id="' +
        id +
        '" data-alpine-root="' +
        id +
        '" x-data="rzCalendarProvider" x-load="eager" data-name="' +
        id +
        '">' +
        child +
        "</div>";
      const sheet = (id, strategy) =>
        '<div id="' +
        id +
        '" x-data="rzSheet" x-load="' +
        strategy +
        '" data-alpine-root="' +
        id +
        '" data-event-trigger-name="sheet-request"></div>';
      const carousel =
        '<section id="album"><div x-data="rzCarousel" x-load="eager" data-alpine-root="album" data-assets=\'["/asset.js"]\'><div x-ref="viewport"></div></div></section>';
      const menu =
        '<div id="menu" x-data="rzDropdownMenu" x-load="eager" data-alpine-root="menu" x-on:keydown.escape.window="handleWindowEscape"><button x-ref="trigger">Menu</button><template x-teleport="body"><div id="menu-content" role="menu"><button role="menuitem">Action</button></div></template></div>';
      const markup =
        menu +
        sheet("a", "eager") +
        sheet("b", "event(start-b)") +
        carousel +
        cmd +
        cal("parent", cal("child", '<button id="day">day</button>')) +
        cb +
        chart("old") +
        '<button id="swap" hx-get="/fragment" hx-target="#chartWrap" hx-swap="outerHTML">Replace</button>' +
        tabs("outer", tabs("inner")) +
        dialog("survivor") +
        '<section id="remove">' +
        dialog("closed") +
        "</section>";
      await page.route("http://audit.local/**", async (route) => {
        const p = new URL(route.request().url()).pathname;
        if (p === "/")
          return route.fulfill({
            contentType: "text/html",
            headers:
              mode === "csp"
                ? {
                    "Content-Security-Policy":
                      "script-src 'self'; object-src 'none'",
                  }
                : {},
            body:
              '<script src="/htmx.js"></script><script type="module" src="/js/' +
              shell +
              '"></script>' +
              markup,
          });
        if (p === "/htmx.js")
          return route.fulfill({
            contentType: "text/javascript",
            body: fs.readFileSync(
              path.join(
                root,
                "src/RizzyUI.Docs/wwwroot/vendor/htmx/htmx.min.js",
              ),
            ),
          });
        if (p === "/items") {
          const q = new URL(route.request().url()).searchParams.get("q");
          if (q === "old") await held;
          return route.fulfill({
            contentType: "application/json",
            body: JSON.stringify([{ value: q, id: q, label: q }]),
          });
        }
        if (p === "/fragment")
          return route.fulfill({
            contentType: "text/html",
            body: chart("new"),
          });
        if (p === "/audit-module.js")
          return route.fulfill({
            contentType: "text/javascript",
            body: "export default () => ({ init() { return new Promise(done => { window.finishInit=done; }) }, destroy(){window.wasDestroyed=true}, ready(){window.readyAfterRemoval = !this.$el.isConnected} })",
          });
        if (p === "/asset.js") {
          await delayedAsset;
          return route.fulfill({
            contentType: "text/javascript",
            body: "window.emblaCalls=[];window.EmblaCarousel=(el)=>{window.emblaCalls.push(el.isConnected);return {on(){},selectedScrollSnap(){return 0},canScrollPrev(){return false},canScrollNext(){return false},scrollSnapList(){return []},destroy(){}}};window.chartCalls=[];window.Chart=class {constructor(canvas){this.data={datasets:[]};window.chartCalls.push([canvas.dataset.gen,canvas.isConnected])} destroy(){} update(){} }",
          });
        }
        if (p.startsWith("/js/"))
          return route.fulfill({
            contentType: "text/javascript",
            body: fs.readFileSync(path.join(root, "src/RizzyUI/wwwroot", p)),
          });
        return route.fulfill({ status: 404, body: "" });
      });
      await page.goto("http://audit.local/");
      await page.waitForFunction(
        () =>
          window.Rizzy?.$data &&
          document.querySelector("#outer [x-data]")?._x_dataStack &&
          document.querySelector("#closed")?._x_dataStack,
      );
      const nested = await page.evaluate(() => ({
        outerTriggers: Rizzy.$data("outer")._triggers.map(
          (x) => x.dataset.value,
        ),
        initial: Rizzy.$data("outer").selectedTab,
      }));
      await page.locator("#outer [role=tab]").first().press("End");
      nested.afterEnd = await page.evaluate(() => ({
        outer: Rizzy.$data("outer").selectedTab,
        focus: document.activeElement.dataset.value,
      }));
      await page.evaluate(() => {
        window.openEvents = [];
        for (const name of ["rz:dialog-after-open", "rz:modal-after-open"])
          document
            .querySelector("#survivor")
            .addEventListener(name, () => window.openEvents.push(name));
        Rizzy.$data("survivor").openModal();
      });
      await page.waitForFunction(() =>
        document.body.classList.contains("overflow-hidden"),
      );
      await page.evaluate(() => document.querySelector("#remove").remove());
      await page.waitForTimeout(100);
      const modal = await page.evaluate(() => ({
        openEvents: window.openEvents,
        stillOpen: Rizzy.$data("survivor").modalOpen,
        locked: document.body.classList.contains("overflow-hidden"),
      }));
      await page.waitForFunction(
        () =>
          window.finishInit &&
          document.querySelector("[data-alpine-root=plot]")?._x_dataStack,
      );
      await page.evaluate(() => document.querySelector("#mod").remove());
      await page.waitForFunction(() => window.wasDestroyed);
      await page.evaluate(() => window.finishInit());
      await page.waitForFunction(() => window.readyAfterRemoval !== undefined);
      await page.waitForFunction(
        () =>
          document.querySelector("#album [x-data]")?._x_dataStack &&
          document.querySelector("#a")?._x_dataStack,
      );
      await page.evaluate(() => {
        document.querySelector("#album").remove();
        window.dispatchEvent(
          new CustomEvent("sheet-request", { detail: { id: "b" } }),
        );
        window.dispatchEvent(new Event("start-b"));
      });
      await page.waitForFunction(
        () => document.querySelector("#b")?._x_dataStack,
      );
      await page.evaluate(
        () => new Promise((resolve) => Alpine.nextTick(resolve)),
      );
      const earlyTarget = await page.evaluate(() => Rizzy.$data("b").open);
      await page.evaluate(() =>
        window.dispatchEvent(
          new CustomEvent("sheet-request", { detail: { id: "b" } }),
        ),
      );
      await page.waitForFunction(() => Rizzy.$data("b").open);
      const liveTarget = await page.evaluate(() => ({
        a: Rizzy.$data("a").open,
        b: Rizzy.$data("b").open,
      }));
      await page.locator("#swap").click();
      await page.waitForSelector("canvas[data-gen=new]", { state: "attached" });
      await page.waitForFunction(
        () => document.querySelector("[data-alpine-root=plot]")?._x_dataStack,
      );
      resolveAsset();
      await page.waitForFunction(() => window.chartCalls?.length);
      await page.waitForTimeout(100);
      const lifecycle = await page.evaluate(() => ({
        chartCalls: window.chartCalls,
        emblaConnectionsAtConstruction: window.emblaCalls,
        readyAfterRemoval: window.readyAfterRemoval,
      }));
      await page.waitForFunction(
        () =>
          document.querySelector("#cmd")?._x_dataStack &&
          document.querySelector("#child")?._x_dataStack,
      );
      const firstRequest = page.waitForRequest((r) =>
        r.url().includes("q=old"),
      );
      await page.evaluate(() => {
        window.oldFetch = Rizzy.$data("cmd").fetchItems("old");
      });
      await firstRequest;
      await page.evaluate(() => Rizzy.$data("cmd").fetchItems("new"));
      releaseOld();
      await page.evaluate(() => window.oldFetch);
      const latestSearch = await page.evaluate(() =>
        Rizzy.$data("cmd").items.map((x) => x.value),
      );
      const calendar = await page.evaluate(() => {
        document
          .querySelector("#day")
          .dispatchEvent(
            new CustomEvent("rz:calendar:click-day", {
              detail: { dates: ["2026-11-15"] },
              bubbles: true,
            }),
          );
        return ["parent", "child"].map((id) => ({
          id,
          dates: [...Rizzy.$data(id).dates],
          posted: document.querySelector("#" + id + " > input")?.value,
        }));
      });
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent("rz:dialog-close"));
        Rizzy.$data("b").close();
      });
      await page.evaluate(() => {
        Rizzy.$data("menu").open = true;
      });
      await page.waitForFunction(() => !!Rizzy.$data("menu")._unregisterLayer);
      await page.evaluate(() => {
        window.vetoCount = 0;
        document
          .querySelector("#menu-content")
          .addEventListener("rz:dismiss", (e) => {
            window.vetoCount++;
            e.preventDefault();
          });
        document.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
          }),
        );
      });
      const menuAfterVeto = await page.evaluate(() => ({
        open: Rizzy.$data("menu").open,
        vetoCount: window.vetoCount,
      }));
      console.log(
        JSON.stringify({
          mode,
          nested,
          modal,
          lifecycle,
          earlyTarget,
          liveTarget,
          latestSearch,
          calendar,
          menuAfterVeto,
          issues,
        }),
      );
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
