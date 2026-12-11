# Remove Empty Lines

An [Obsidian](https://obsidian.md) plugin that removes empty and whitespace-only lines, either from the whole note or from just the part you're working on.

## Commands

**Remove empty lines** removes every empty line from the selection, or from the whole note if nothing is selected.

**Remove empty lines from current section** works on a smaller part of the note:

- With text selected: just the selection.
- With the cursor on a heading: that heading's section, down to the next heading of the same or higher level (subsections included).
- Otherwise: the paragraph the cursor is in.

The eraser icon in the ribbon runs the first command; **Shift+click** it to run the second.

Both commands can be given hotkeys in *Settings → Hotkeys*.

## Install

The plugin is not in Obsidian's community plugin browser. To install it:

**With BRAT:** install the [BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin, choose *Add beta plugin*, and enter `supernovaria/obsidian-remove-empty-lines`.

**By hand:** download `main.js` and `manifest.json` from the [latest release](https://github.com/supernovaria/obsidian-remove-empty-lines/releases/latest), put them in `<your vault>/.obsidian/plugins/remove-empty-lines/`, then enable *Remove Empty Lines* under *Settings → Community plugins*.

## Build

```
npm install
npm run build
```

This writes `main.js`. `npm run dev` rebuilds on every change.

## License

MIT
