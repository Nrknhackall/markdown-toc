#!/usr/bin/env node
export function buildToc(markdown) {
  return [...markdown.matchAll(/^(#{1,6})\s+(.+)$/gm)].map((match) => {
    const title = match[2].trim().replace(/[`*_]/g, '');
    const slug = title.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
    return `${'  '.repeat(match[1].length - 1)}- [${title}](#${slug})`;
  }).join('\n');
}
if (import.meta.url === `file://${process.argv[1]}`) process.stdout.write(buildToc(await import('node:fs/promises').then((fs) => fs.readFile(0, 'utf8'))) + '\n');
