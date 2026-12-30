// Photographs every component in light, dark and phone layouts, and compares two sets.
// Usage: node shots.cjs <tag>            takes the pictures into out/shots/<tag>
//        node shots.cjs <before> <after> lists the ones that differ
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const out = path.join(__dirname, "out");
const dir = (tag) => path.join(out, "shots", tag);
const [tag = "gallery", after] = process.argv.slice(2);
const LAYOUTS = [
	["light", "", 1000],
	["dark", "", 1000],
	["light", "is-mobile is-phone", 400],
];

async function take() {
	const names = JSON.parse(fs.readFileSync(path.join(out, "names.json")));
	fs.mkdirSync(dir(tag), { recursive: true });
	const browser = await chromium.launch();
	const problems = [];
	for (const [theme, body, width] of LAYOUTS) {
		for (const name of names) {
			const page = await browser.newPage({ viewport: { width, height: 1800 }, reducedMotion: "reduce" });
			page.on("pageerror", (e) => problems.push(`${name}: ${e.message}`));
			// A fixed clock keeps "today" the same in every run.
			await page.clock.setFixedTime(new Date("2026-12-30T10:00:00"));
			await page.setContent(`<!doctype html><html data-theme="${theme}"><body class="${body}"><div id="root"></div></body></html>`);
			await page.addStyleTag({ path: path.join(__dirname, "tokens.css") });
			await page.addStyleTag({ path: path.join(out, `${tag}.css`) });
			await page.addScriptTag({ path: path.join(out, `${tag}.js`) });
			await page.evaluate((n) => ObsidianUiKit.demo(n, document.getElementById("root")), name);
			await page.waitForTimeout(350);
			for (const text of await page.locator("[data-kit-error]").allTextContents()) problems.push(`${name}: ${text}`);
			await page.screenshot({ path: path.join(dir(tag), `${name}-${theme}-${width}.png`) });
			await page.close();
		}
	}
	await browser.close();
	console.log(`${names.length * LAYOUTS.length} pictures`, problems);
	process.exitCode = problems.length ? 1 : 0;
}

function compare() {
	const files = fs.readdirSync(dir(tag));
	const changed = files.filter((f) => {
		const other = path.join(dir(after), f);
		return !fs.existsSync(other) || !fs.readFileSync(path.join(dir(tag), f)).equals(fs.readFileSync(other));
	});
	console.log(`${files.length} compared, ${changed.length} different`, changed);
	process.exitCode = changed.length ? 1 : 0;
}

if (after) compare();
else void take();
