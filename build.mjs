import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), "src") + path.sep;

/** Swap the kit's own `uik-` class names for the plugin's, so two plugins never share styles. */
export function applyPrefix(text, prefix) {
	return text.replace(/\buik-/g, `${prefix}-`);
}

/** Keep only the named parts of the kit's stylesheet: the text in its section comments. */
export function pickParts(css, parts) {
	const sections = css.split(/^(?=\/\* [A-Z][^\n]* \*\/$)/m);
	const name = (section) => /^\/\* (.*) \*\/$/m.exec(section)?.[1];
	const missing = parts.filter((p) => !sections.some((s) => name(s) === p));
	if (missing.length) throw new Error(`No such part of the kit's styles: ${missing.join(", ")}`);
	return sections.filter((s) => parts.includes(name(s))).join("");
}

/**
 * esbuild plugin. Renames the kit's classes to `<prefix>-…` and writes one
 * stylesheet: the kit's styles first, then the plugin's own, so the plugin wins.
 * A small plugin can list the `parts` whose styles it needs.
 */
export function uiKit({ prefix, styles, outStyles = "styles.css", parts }) {
	if (!/^[a-z][a-z0-9]*$/.test(prefix ?? "")) throw new Error("uiKit needs a short lowercase prefix");
	const kitStyles = path.join(src, "styles.css");
	return {
		name: "obsidian-ui-kit",
		setup(build) {
			// esbuild ignores a package's own tsconfig, so say how its JSX compiles.
			build.initialOptions.jsx ??= "automatic";
			build.onLoad({ filter: /[\\/]src[\\/][^\\/]+\.tsx?$/ }, async (args) => {
				if (!args.path.startsWith(src)) return undefined;
				return {
					contents: applyPrefix(await readFile(args.path, "utf8"), prefix),
					loader: args.path.endsWith("x") ? "tsx" : "ts",
					// Rebuild in watch mode when only a stylesheet changed.
					watchFiles: [args.path, kitStyles, path.resolve(styles)],
				};
			});
			build.onEnd(async (result) => {
				if (result.errors.length) return;
				const [kit, own] = await Promise.all([readFile(kitStyles, "utf8"), readFile(styles, "utf8")]);
				await writeFile(
					outStyles,
					`/* Generated. Edit ${styles}, or obsidian-ui-kit for the shared parts. */\n\n${applyPrefix(parts ? pickParts(kit, parts) : kit, prefix)}\n${own}`,
				);
			});
		},
	};
}
