import type { AstroConfig } from "astro";
import { maskIconFileName, maskIcons, maskIconUrl } from "../mask-icons.ts";
import { renderIcon } from "../render-icon.ts";

type VitePlugin = NonNullable<AstroConfig["vite"]["plugins"]>[number];

export function maskIconAssets(): VitePlugin {
  const icons = Object.values(maskIcons);

  return {
    name: "mask-icon-assets",
    configureServer(server) {
      const routes = new Map(icons.map((icon) => [maskIconUrl(icon, server.config.base), icon]));

      server.middlewares.use(async (request, response, next) => {
        const url = request.url?.split("?", 1)[0];
        const icon = url && routes.get(url);
        if (!icon || (request.method !== "GET" && request.method !== "HEAD")) {
          next();
          return;
        }

        try {
          const [collection, name] = icon;
          const svg = await renderIcon(collection, name);
          response.setHeader("Content-Type", "image/svg+xml");
          response.setHeader("Cache-Control", "no-cache");
          response.end(request.method === "HEAD" ? undefined : svg);
        } catch (error) {
          next(error);
        }
      });
    },
    async generateBundle() {
      if (this.environment.name !== "client") return;

      await Promise.all(icons.map(async (icon) => {
        const [collection, name] = icon;
        this.emitFile({
          type: "asset",
          fileName: maskIconFileName(icon),
          source: await renderIcon(collection, name),
        });
      }));
    },
  };
}
