import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const pagesBasePath = (process.env.BASE_PATH ?? "")
  .trim()
  .replace(/^\/+|\/+$/g, "");

export default defineConfig({
  base: pagesBasePath ? "/" + pagesBasePath + "/" : "/",
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
});
