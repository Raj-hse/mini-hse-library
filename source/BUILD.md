# Mini HSE Library – build sources

The live app is `../index.html` (single self-contained HTML). These are its sources.

## Build
```
cd source
npm install jszip@3.10.1 pdfjs-dist@3.11.174
python3 build.py <version> <TEST|DEMO|LIVE>     # -> dist/MiniHSE_Library_v<version>_<stage>.html
```

## Qatar Law content
All law summaries are in `law24.js` (`LAWS` array, `LAW_UPDATED` date). Edit there, keep plain-English
summaries with article numbers and source links. Never copy official text verbatim.

## Release rules (owner: Raj)
- TEST first: copy the TEST build to `../test/mhl-<version>-test.html` (new filename each time). Live app unchanged.
- Go live ONLY after Raj says "approve": build LIVE, copy to `../index.html`, bump `CACHE` in `../sw.js`,
  set `../version.json` to the new version, add a changelog entry in `src.html` (CHANGELOG list), commit, push.
- Before any release: syntax-check every <script> in the built HTML (node `new Function`).
