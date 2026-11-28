# highlightjs-odin &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-odin/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-odin.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-odin)

This repository contains a [Highlight.js](https://highlightjs.org/) plugin for the [Odin language](https://odin-lang.org/).
It registers under the name `odin`, with the aliases `odin-lang` and `odinlang`.
The grammar uses no regex lookbehind, so it is safe to load in browsers without lookbehind support.

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-odin
```

Then register the language:

```js
import hljs from "highlight.js";
import hljsDefineOdin from "@exercism/highlightjs-odin";

hljs.registerLanguage("odin", hljsDefineOdin);
```

## Tests

To run the tests, run:

```shell
bun test
```

The files in `test/markup/` are Odin sources, each with the HTML it should highlight to in a matching `.expected` file.
Most of them are example solutions from the [Exercism Odin track](https://github.com/exercism/odin).
After a deliberate change to the grammar, regenerate the `.expected` files and check the differences by hand.

## Publish on NPM

To publish the package, run:

```shell
bun publish
```

## Local development

First, install the dependencies:

```shell
bun install
```

Then run:

```shell
bun dev
```

This will start a [Vite dev server](https://vite.dev/) with a page of highlighted Odin code.
