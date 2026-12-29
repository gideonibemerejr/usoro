# @usoro/contracts

The component contract from [Usoro](https://github.com/gideonibemerejr/usoro). A contract records what a component accepts and how design terms translate to code, so people and coding agents work from the same facts. This is a preview, so APIs can change between versions.

```sh
npm install @usoro/contracts@preview
```

It works with your existing components. You don't need the Usoro UI package, and Zod is the only dependency.

```js
import { component, reference, resolve } from "@usoro/contracts/component"
```

- `component` validates a record.
- `resolve` answers one design choice against a record. When there is no supported answer it returns `review` with a reason.
- `reference` writes a Markdown reference from a record.

See the [contract guide](https://github.com/gideonibemerejr/usoro/blob/main/docs/contracts.md) and the [reasoning behind the format](https://github.com/gideonibemerejr/usoro/blob/main/docs/decisions/0001-contract-vocabulary.md).

MIT
