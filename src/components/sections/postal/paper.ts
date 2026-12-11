/** Shared field styles for inquiry steps 1–3, which sit on the site's dark card (the letter in step 4 stays paper). */

/** Amber ink: everything the visitor has chosen or written. */
export const INK = "#b45309";

/** Label above a field. */
export const PAPER_LABEL = "block text-sm font-semibold text-neutral-300";

/** Recessed well matching the budget slider's number box (KeyCapSlider): used by every text field in steps 2 and 3. */
const RECESSED_WELL =
  "h-12 rounded-xl transition-colors bg-[#0a0a0c] border border-black/90 border-b-gray-600 shadow-[inset_0_3px_7px_rgba(0,0,0,0.95),inset_0_0_0_1px_rgba(255,255,255,0.06),0_1px_2px_rgba(255,255,255,0.08)]";

/** A text input set into the recessed well. */
export const RECESSED_FIELD = `block w-full px-3 ${RECESSED_WELL} text-sm font-bold text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-neutral-500 aria-[invalid=true]:border-red-400`;

/**
 * The same well for the date picker's input group (its input and calendar button sit inside).
 * InputGroup adds its own dark-mode fill, hover border and focus ring, so those are overridden here.
 */
export const RECESSED_GROUP = `px-1 ${RECESSED_WELL} dark:bg-[#0a0a0c] hover:border-black/90 hover:border-b-gray-600 has-[input:focus]:border-neutral-500 has-[[data-slot=input-group-control]:focus-visible]:border-neutral-500 has-[[data-slot=input-group-control]:focus-visible]:ring-0 [&_input]:text-sm [&_input]:font-bold [&_input]:text-neutral-200 [&_input]:placeholder:text-neutral-500 [&_button]:text-neutral-400`;

/** Small helper or error line under a field. */
export const PAPER_HINT = "mt-1.5 text-xs text-neutral-500";
export const PAPER_ERROR = "mt-1.5 text-xs font-medium text-red-400";
