export interface DesignMaisonOptions {
    /** Same name as given to `createTheme` and `createLang`. */
    app: string;
    /** Set to false for an app in one language only. */
    lang?: boolean;
}
export declare function designMaison(options: DesignMaisonOptions): {
    name: string;
    transformIndexHtml(): {
        tag: string;
        children: string;
        injectTo: 'head';
    }[];
};
