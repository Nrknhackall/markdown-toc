#!/usr/bin/env node

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[`*_]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function buildToc(markdown) {
  const usedSlugs = new Set();
  const toc = [];
  let fence = null;

  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (
        fenceMatch &&
        fenceMatch[1][0] === fence.character &&
        fenceMatch[1].length >= fence.length &&
        fenceMatch[2].trim() === ''
      ) {
        fence = null;
      }
      continue;
    }
    if (fenceMatch) {
      fence = { character: fenceMatch[1][0], length: fenceMatch[1].length };
      continue;
    }

    const heading = line.match(/^ {0,3}(#{1,6})(?:[ \t]+(.*)|[ \t]*)$/);
    if (!heading?.[2]) continue;

    const title = heading[2].replace(/[ \t]+#+[ \t]*$/, '').trim().replace(/[`*_]/g, '');
    if (!title) continue;

    const baseSlug = slugify(title);
    let slug = baseSlug;
    let suffix = 0;
    while (usedSlugs.has(slug)) {
      suffix += 1;
      slug = `${baseSlug}-${suffix}`;
    }
    usedSlugs.add(slug);

    toc.push(`${'  '.repeat(heading[1].length - 1)}- [${title}](#${slug})`);
  }

  return toc.join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.stdin.setEncoding('utf8');
  let markdown = '';
  for await (const chunk of process.stdin) markdown += chunk;
  process.stdout.write(buildToc(markdown) + '\n');
}
