import test from 'node:test'; import assert from 'node:assert/strict'; import { buildToc } from '../src/cli.mjs';
test('builds nested links and removes markdown emphasis', () => { assert.equal(buildToc('# Hello World\n\n## `API` *notes*'), '- [Hello World](#hello-world)\n  - [API notes](#api-notes)'); });
