// @vitest-environment node

import { compileString } from 'sass';

describe('custom light theme specificity', () => {
  it.each(['beige', 'blue', 'orange', 'pastel', 'pink', 'red', 'white'])(
    'does not increase the specificity of %s theme rules',
    (theme) => {
      const { css } = compileString(
        `@use 'app/javascript/styles/custom-themes/${theme}';`,
        { loadPaths: [process.cwd(), 'node_modules'] },
      );

      expect(css).toMatch(
        /:where\(html\[data-color-scheme=light\]\) \.picture-in-picture__footer/,
      );
      expect(css).not.toMatch(
        /(?:^|\n)html\[data-color-scheme=light\]\s+[^,{]+/,
      );
      expect(css).toContain(
        '.media-modal__overlay .picture-in-picture__footer {\n  border-radius: 0;\n  border: none;\n  background: transparent;',
      );
    },
    30_000,
  );
});
