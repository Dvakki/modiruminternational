import { defineConfig } from "vite";
import { resolve, basename } from "path";

const input = {
    main: resolve(__dirname, "assets/js/main.js"),
    css: resolve(__dirname, "assets/scss/main.scss"),
    app: resolve(__dirname, "assets/css/app.css"),
    base: resolve(__dirname, "assets/scss/base.scss"),
};

const themeName = "main";

const isProduction = process.env.NODE_ENV != "production";

export default defineConfig({
    base: isProduction
        ? `/themes/${themeName}/assets/build/`
        : `/${process.env.VITE_PROJECT_NAME}/themes/${themeName}/assets/build/`,
    // base: `/themes/${themeName}/assets/build/`,
    build: {
        rollupOptions: {
            input,
        },
        manifest: true,
        emptyOutDir: true,
        outDir: resolve(__dirname, "assets/build"),
    },
    css: {
        postcss: {
            plugins: [
                require("postcss-import"),
                require("tailwindcss"),
                require("autoprefixer"),
            ],
        },
    },
    server: {
        hmr: {
            // Do not use encrypted connections for the HMR websocket.
            protocol: "ws",
        },
    },
});
