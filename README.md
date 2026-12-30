# Obsidian UI kit

The parts my Obsidian plugins share. Pictures of every part, in every state, are in the [gallery](https://claude.ai/artifact/Ns3Qr4ztPfD9tajyBLsMRL).

It is a library, not a plugin. Each plugin pins an exact commit and bundles its own copy, so updating the kit never changes a plugin until that plugin asks for it.

## Use it

```sh
npm install --legacy-peer-deps github:Camo651/obsidian-ui-kit#<commit>
```

Add the build helper to `esbuild.config.mjs`:

```js
import { uiKit } from "obsidian-ui-kit/build";

plugins: [uiKit({ prefix: "ccb", styles: "src/styles.css" })],
```

It does two things:

- Swaps the kit's `uik-` class names for the plugin's own prefix, so two plugins never fight over styles.
- Writes `styles.css`: the kit's styles, then the plugin's from `src/styles.css`. The root `styles.css` is generated, so keep it out of git.

Then import what you need:

```tsx
import { FieldList, LabeledField, Tabs } from "obsidian-ui-kit";
```

### Without React

A small plugin can import from `obsidian-ui-kit/dom`, which never pulls React in: the calendar, popovers, dialogs, the drawer, dates, presses and vibration. List the `parts` whose styles it needs, named as in the comments in `src/styles.css`:

```js
uiKit({ prefix: "dnc", styles: "src/styles.css", parts: ["Icon", "Popover and calendar"] })
```

## What's in it

| Part | What it is |
|---|---|
| `Button`, `TextButton`, `IconButton` | Buttons, all reachable by keyboard |
| `Chip`, `ChipRow`, `Tag` | A value to change or clear; one of several |
| `Icon`, `Toggle` | A Lucide icon at text size; an on/off switch |
| `SegmentedPicker` | Pick one of two to four options |
| `EditableTitle`, `InlineNote`, `SearchBox` | Text you click to edit; a search field |
| `Section`, `SectionHead`, `SidePanel` | Headings with counts, foldable; the sidebar's shell |
| `Tabs` | Views of the same page, with counts |
| `FieldList`, `LabeledField` | Labelled values, beside or `stacked` |
| `SettingRow` | A row on a settings screen |
| `StatusPill`, `ProgressBar` | A dot and a word; a thin bar |
| `ShowMore` | The first few, a link for the rest, a line for none |
| `HoldMenu`, `CascadeMenu` | One list of entries: `HoldMenu` for touch, `CascadeMenu` for a mouse |
| `Calendar`, `DatePicker` | A month grid; a chip that opens it |
| `PresetPicker` | A chip that opens quick values and a box |
| `ConfirmDialog`, `NameDialog` | Ask before destroying; ask for a name |
| `dockAsDrawer`, `wantsDrawer` | Turn any dialog into a bottom sheet on a phone |
| `Popover`, `ValueChip` | What the pickers are built from |
| `useAutoGrow`, `mountRoot`, `pressable`, `swallowGesture` | Growing text boxes, React in Obsidian, presses |
| `tick`, `bump`, `thud` | Vibration, light to strong |

## Adding a part

A part moves here when a second plugin needs it. Until then it stays where it is.

- Nothing in here may know about tasks, projects or any plugin's data. Take what you need as props.
- Class names start with `uik-`. Colours, sizes and radii come from Obsidian's variables.
- Run `npm run check`.

## Checking nothing moved

The gallery draws each part from real source, next to clones of the three plugins:

```sh
cd gallery && npm install
npm run build -- before && npm run shots -- before
# make the change
npm run build -- after && npm run shots -- after
npm run shots -- before after
```

## Releasing

Change the version in `package.json` and merge. A plugin moves to it by installing the new commit, with the command at the top.
