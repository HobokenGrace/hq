/**
 * Check that every `--hg-*` name used in the design guide is defined in tokens.css.
 *
 * tokens.css is the only token file. Pages, guide assets, and docs refer to its
 * custom properties by name; a rename that misses a page leaves a `var()` that
 * silently falls back. This check catches that.
 *
 * Usage: bun design/tools/check-tokens.ts
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const NAME = /--hg-[a-z0-9_-]+/g;
const SCANNED = /\.(html|css|js|md)$/;

/** Names defined in a stylesheet, in order, with duplicates kept. */
export function definedNames(css: string): string[] {
    return [...css.matchAll(/(--hg-[a-z0-9_-]+)\s*:/g)].map((m) => m[1]);
}

/** Every `--hg-*` name mentioned in a file, in `var()` or in prose. A prefix such as `--hg-line-<role>` is not a name. */
export function usedNames(text: string): string[] {
    return (text.match(NAME) ?? []).filter((name) => !name.endsWith('-'));
}

export interface Problem {
    file: string;
    message: string;
}

/** Find duplicate definitions in tokens.css and names in other files that tokens.css does not define. */
export function checkTokens(tokensCss: string, files: { path: string; text: string }[]): Problem[] {
    const problems: Problem[] = [];
    const defined = definedNames(tokensCss);
    const seen = new Set<string>();
    for (const name of defined) {
        if (seen.has(name)) problems.push({ file: 'tokens.css', message: `${name} is defined twice` });
        seen.add(name);
    }
    for (const { path, text } of files) {
        const missing = [...new Set(usedNames(text))].filter((name) => !seen.has(name));
        for (const name of missing) problems.push({ file: path, message: `${name} is not defined in tokens.css` });
    }
    return problems;
}

function listFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        if (entry.name.startsWith('.') || entry.name === 'node_modules') return [];
        const path = join(dir, entry.name);
        return entry.isDirectory() ? listFiles(path) : SCANNED.test(entry.name) ? [path] : [];
    });
}

if (import.meta.main) {
    const designDir = join(import.meta.dir, '..');
    const tokensPath = join(designDir, 'tokens.css');
    const files = listFiles(designDir)
        .filter((path) => path !== tokensPath)
        .map((path) => ({ path: relative(designDir, path), text: readFileSync(path, 'utf8') }));
    const tokensCss = readFileSync(tokensPath, 'utf8');
    const problems = checkTokens(tokensCss, files);
    for (const p of problems) console.error(`- ${p.file}: ${p.message}`);
    if (problems.length) process.exit(1);
    console.log(`token check passed: ${new Set(definedNames(tokensCss)).size} tokens in tokens.css; ${files.length} files use only defined names.`);
}