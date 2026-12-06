// @vitest-environment node

import { compileString } from 'sass';

interface CssRule {
  selectors: string[];
  declarations: string;
}

const findRules = (css: string): CssRule[] =>
  [...css.matchAll(/(?:^|\n)([^{}]+)\{([^{}]*)\}/g)].flatMap(
    (match): CssRule[] => {
      const selectors = match[1];
      const declarations = match[2];

      if (!selectors || declarations === undefined) {
        return [];
      }

      return [
        {
          selectors: selectors.split(',').map((selector) => selector.trim()),
          declarations,
        },
      ];
    },
  );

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

      const rules = findRules(css);
      const hasThemedDesktopBackground = rules.some(
        ({ selectors, declarations }) =>
          selectors.includes('[data-color-scheme=light]') &&
          declarations.includes('--color-bg-desktop:') &&
          !declarations.includes(
            '--color-bg-desktop: var(--base-color-bg-desktop)',
          ),
      );
      expect(hasThemedDesktopBackground).toBe(true);

      const themedSurfaces = [
        '.column > .scrollable',
        '.detailed-status',
        '.dropdown-menu',
        '.actions-modal',
        '.display-case__case',
        '.embed-modal .embed-modal__container .embed-modal__html',
        '.picture-in-picture-placeholder',
      ];

      themedSurfaces.forEach((selector) => {
        const themedSelector = `:where(html[data-color-scheme=light]) ${selector}`;
        const usesPrimaryBackground = rules.some(
          ({ selectors, declarations }) =>
            selectors.includes(themedSelector) &&
            declarations.includes('background: var(--color-bg-primary);'),
        );

        expect(usesPrimaryBackground).toBe(true);
      });

      if (theme === 'blue') {
        expect(css).not.toContain(
          ':where(html[data-color-scheme=light]) .flash-message a, :where(html[data-color-scheme=light]) .flash-message.translation-prompt {\n  color: #fff;',
        );
      }
    },
    30_000,
  );
});
