import { continueRender, delayRender, staticFile } from 'remotion';

/**
 * Channel handwriting font, bundled in public/fonts so renders do not depend on
 * fonts installed on the machine. Sriracha (SIL OFL 1.1, public/fonts/Sriracha-OFL.txt)
 * covers the full Vietnamese character set; Kalam did not.
 */
export const HANDWRITING_FONT_FAMILY = 'Sriracha';
export const HANDWRITING_FONT_STACK = `"${HANDWRITING_FONT_FAMILY}", "Comic Sans MS", "Segoe Print", cursive`;

let started = false;

/** Loads bundled fonts once and holds rendering until they are ready. */
export function ensureChannelFonts(): void {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender(`Loading font ${HANDWRITING_FONT_FAMILY}`);
  const face = new FontFace(
    HANDWRITING_FONT_FAMILY,
    `url('${staticFile('fonts/Sriracha-Regular.ttf')}') format('truetype')`,
    { weight: '400', style: 'normal' },
  );
  face
    .load()
    .then((loaded) => {
      document.fonts.add(loaded);
      continueRender(handle);
    })
    .catch((error) => {
      console.error(`Could not load ${HANDWRITING_FONT_FAMILY}; falling back to system cursive.`, error);
      continueRender(handle);
    });
}
