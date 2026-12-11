# AGENTS.md

## ui-sdk

Before using ui-sdk (`@ui-sdk/react`, `@ui-sdk/core`), follow the `ui-sdk` skill if it's installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`.

To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` in the same folder.

**Do not import `@ui-sdk/core/web.css` globally.** It styles bare elements (`a` gets underlined, plus `hr`, `code` and `kbd`) and every `[data-slot]` element. The shadcn components in `src/components/ui/` use 33 of the same `data-slot` names (`dialog-content`, `input`, `select-trigger`, `switch`, `tabs-list`, `tooltip-content`, ...). A global import underlines every link and restyles existing dialogs, inputs and selects. When a page needs ui-sdk components, load its styles scoped to that subtree only.
