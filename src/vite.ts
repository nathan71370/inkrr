// Vite plugin: inlines the boot script at the end of <head>, so index.html has nothing to copy.
import { bootScript } from './index.ts';

export interface DesignMaisonOptions {
  /** Same name as given to `createTheme` and `createLang`. */
  app: string;
  /** Set to false for an app in one language only. */
  lang?: boolean;
}

export function designMaison(options: DesignMaisonOptions) {
  return {
    name: 'design-maison',
    transformIndexHtml() {
      return [{ tag: 'script', children: bootScript(options.app, { lang: options.lang }), injectTo: 'head' as const }];
    },
  };
}
