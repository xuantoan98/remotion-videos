import { continueRender, delayRender, staticFile } from 'remotion';

/**
 * Channel fonts, bundled in public/fonts so renders do not depend on fonts
 * installed on the machine. Both cover the full Vietnamese character set.
 *  - Primary: Noto Sans variable font, weights 100–900 (SIL OFL 1.1, public/fonts/NotoSans-OFL.txt).
 *  - Handwriting: Sriracha, single weight (SIL OFL 1.1, public/fonts/Sriracha-OFL.txt). Kalam lacked Vietnamese.
 */
export const PRIMARY_FONT_FAMILY = 'Noto Sans';
export const PRIMARY_FONT_STACK = `"${PRIMARY_FONT_FAMILY}", Arial, sans-serif`;
export const HANDWRITING_FONT_FAMILY = 'Sriracha';
export const HANDWRITING_FONT_STACK = `"${HANDWRITING_FONT_FAMILY}", "Comic Sans MS", "Segoe Print", cursive`;

const FACES: Array<{ family: string; file: string; descriptors: FontFaceDescriptors }> = [
  { family: PRIMARY_FONT_FAMILY, file: 'fonts/NotoSans-Variable.ttf', descriptors: { weight: '100 900', style: 'normal' } },
  { family: HANDWRITING_FONT_FAMILY, file: 'fonts/Sriracha-Regular.ttf', descriptors: { weight: '400', style: 'normal' } },
];

let started = false;

/** Loads bundled fonts once and holds rendering until they are ready. */
export function ensureChannelFonts(): void {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading channel fonts');
  Promise.all(
    FACES.map(({ family, file, descriptors }) =>
      new FontFace(family, `url('${staticFile(file)}') format('truetype')`, descriptors)
        .load()
        .then((loaded) => {
          document.fonts.add(loaded);
        })
        .catch((error) => {
          console.error(`Could not load font ${family}; falling back to the next font in the stack.`, error);
        }),
    ),
  ).then(() => continueRender(handle));
}
