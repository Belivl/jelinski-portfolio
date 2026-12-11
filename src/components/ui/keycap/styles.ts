/**
 * The keycap material, shared by every hand-assembled key in the site
 * (KeyCapDisclosure rows, the gallery view switch, filter category keys).
 * A key is three nested layers: socket well → bevelled bezel → face.
 * KeyCapButton composes the same look internally for its standard sizes.
 *
 * Colours come from the --key-* tokens in index.css: warm white plastic in light mode,
 * black keys in dark mode. Use these classes rather than raw hex so both themes work.
 */

/** Recessed well the key sits in. */
export const KEYCAP_SOCKET =
  "bg-(--key-socket-bg) border border-(--key-socket-border) border-b-(--key-socket-border-b) shadow-(--key-socket-shadow)";

/** Vertical key travel: resting keys dip on hover/press, pressed keys stay down. */
export const keycapTravel = (pressed: boolean) =>
  pressed ? "translate-y-0.5" : "hover:translate-y-px active:translate-y-0.5";

/** Bevelled chassis around the face. Expects a `group` ancestor for hover. */
export const keycapBezel = (pressed: boolean) =>
  pressed
    ? "bg-linear-to-b from-(--key-bezel-press-from) to-(--key-bezel-press-to) shadow-(--key-bezel-press-shadow)"
    : "bg-linear-to-b from-(--key-bezel-from) via-(--key-bezel-via) to-(--key-bezel-to) shadow-(--key-bezel-shadow) group-hover:from-(--key-bezel-hover-from) group-hover:to-(--key-bezel-hover-to)";

/** The face you press. Pressed faces sink and read amber. */
export const keycapFace = (pressed: boolean) =>
  pressed
    ? "bg-linear-to-b from-(--key-face-press-from) to-(--key-face-press-to) text-(--key-text-active) shadow-(--key-face-press-shadow)"
    : "bg-linear-to-b from-(--key-face-from) to-(--key-face-to) text-(--key-text) shadow-(--key-face-shadow)";

/** Shadow the key casts into its socket: tall at rest, shorter on hover, flat when pressed. */
export const KEYCAP_CAST =
  "shadow-(--key-cast-rest) hover:shadow-(--key-cast-hover) active:shadow-(--key-cast-press)";
