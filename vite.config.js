import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  appType: "mpa",
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        destinations: resolve(__dirname, "destinations.html"),
        destination: resolve(__dirname, "destination.html"),
        nature: resolve(__dirname, "nature.html"),
        culture: resolve(__dirname, "culture.html"),
        food: resolve(__dirname, "food.html"),
        about: resolve(__dirname, "about.html"),
        contact: resolve(__dirname, "contact.html"),
        saved: resolve(__dirname, "saved.html"),
        plan: resolve(__dirname, "plan.html"),
      },
    },
  },
});
