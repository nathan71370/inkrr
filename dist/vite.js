// Vite plugin: inlines the boot script at the end of <head>, so index.html has nothing to copy.
import { bootScript } from './index.js';
export function designMaison(options) {
    return {
        name: 'design-maison',
        transformIndexHtml() {
            return [{ tag: 'script', children: bootScript(options.app, { lang: options.lang }), injectTo: 'head' }];
        },
    };
}
