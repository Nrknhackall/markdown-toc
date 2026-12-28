import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildToc } from '../src/cli.mjs';

test('builds nested links and removes markdown emphasis', () => {
  assert.equal(buildToc('# Hello World\n\n## `API` *notes*'), '- [Hello World](#hello-world)\n  - [API notes](#api-notes)');
});

test('adds GitHub-style suffixes to duplicate heading slugs', () => {
  assert.equal(
    buildToc('## Same\n## Same\n## Same-1\n## Same'),
    '  - [Same](#same)\n  - [Same](#same-1)\n  - [Same-1](#same-1-1)\n  - [Same](#same-2)',
  );
});

test('ignores headings inside backtick and tilde fenced code blocks', () => {
  const markdown = [
    '# Visible',
    '```md',
    '## Hidden backtick heading',
    '```',
    '~~~md',
    '## Hidden tilde heading',
    '~~~',
    '## Also visible',
  ].join('\n');

  assert.equal(buildToc(markdown), '- [Visible](#visible)\n  - [Also visible](#also-visible)');
});

test('removes closing hashes from heading text and anchor', () => {
  assert.equal(buildToc('## API ##'), '  - [API](#api)');
});

test('runs the CLI when its script path contains spaces', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'markdown toc '));
  const cliPath = join(directory, 'toc cli.mjs');

  try {
    await copyFile(fileURLToPath(new URL('../src/cli.mjs', import.meta.url)), cliPath);
    const result = spawnSync(process.execPath, [cliPath], { encoding: 'utf8', input: '## API\n' });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '  - [API](#api)\n');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
