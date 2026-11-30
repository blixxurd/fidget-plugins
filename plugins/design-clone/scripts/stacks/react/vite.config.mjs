// The react stack's dev server settings: the plugin's own file, passed to Vite with --config,
// so Vite never loads a config, PostCSS setup or package from the clone. Everything it runs in
// Node is the plugin's or comes from the pinned packages in the plugin's data directory;
// the clone's own files are only transformed and sent to the browser.
import { join } from "node:path";

const root = process.env.DC_ROOT;
const modules = join(process.env.DC_STACK, "node_modules");
const pkg = (name) => join(modules, name);

export default {
  root,
  cacheDir: process.env.DC_CACHE,
  envDir: process.env.DC_ENV_DIR,
  publicDir: join(root, "public"),
  clearScreen: false,
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: [
      { find: /^react-dom$/, replacement: pkg("react-dom") },
      { find: /^react-dom\/(.*)$/, replacement: `${pkg("react-dom")}/$1` },
      { find: /^react$/, replacement: pkg("react") },
      { find: /^react\/(.*)$/, replacement: `${pkg("react")}/$1` },
    ],
  },
  optimizeDeps: { include: ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime"] },
  server: { host: "127.0.0.1", strictPort: true, open: false, fs: { strict: true, allow: [root, modules] } },
};
