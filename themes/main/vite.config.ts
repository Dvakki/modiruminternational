import { defineConfig } from "vite";
import tailwindcss from '@tailwindcss/vite';
import { resolve, basename } from "path";

// Your JS/TS/CSS entrypoints.
const input = {
    mainScript: resolve(__dirname, "assets/js/main.js"),
    critical: resolve(__dirname, "assets/scss/critical.scss"),
    mainStyle: resolve(__dirname, "assets/scss/main.scss"),
    app: resolve(__dirname, "assets/css/app.css"),
};

// Auto detect the theme name, works only if one theme is available.
const themeName = "main";

// Determine if we are in production or development mode
const isProduction = process.env.NODE_ENV != "production";

export default defineConfig({
    // Included assets will use this path as the base URL.
    base: isProduction
        ? `/themes/${themeName}/assets/build/`
        : `/finncure-ocms/themes/${themeName}/assets/build/`,
    build: {
        rollupOptions: {
            input,
        },
        manifest: true,
        emptyOutDir: true,
        outDir: resolve(__dirname, "assets/build"),
    },
    server: {
        hmr: {
            // Do not use encrypted connections for the HMR websocket.
            protocol: "ws",
        },
    },
    plugins: [
        tailwindcss(),
    ],
    resolve: {
        alias: {
        // Optional: alias if you want to import as "lenis"
        'lenis': '@studio-freight/lenis'
        },
    },
});
