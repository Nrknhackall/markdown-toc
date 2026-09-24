# markdown-toc

標準入力のMarkdownから、見出し階層を保った目次を生成する小さなCLIです。ドキュメント更新時に手作業でリンクを管理しないための道具として作っています。

```bash
printf '# Overview\n\n## API\n' | node src/cli.mjs
pnpm test
```

見出しの深さをインデントへ変換し、GitHub形式のslugを作ります。外部パッケージは使わず、CIでも同じNode.js標準環境で再現できます。
