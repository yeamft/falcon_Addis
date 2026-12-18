import { a as HTTPError, f as toRequest } from "../_libs/h3.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
import "node:stream";
function lazyService(name, loader) {
  let mod;
  return {
    fetch(req) {
      if (mod) {
        return mod.fetch(req);
      }
      return loader().then((_mod) => {
        const m = typeof _mod.default?.fetch === "function" ? _mod.default : _mod;
        if (typeof m.fetch !== "function") {
          throw new TypeError(`[nitro] Service "${name}" entry does not export a \`fetch\` handler.`);
        }
        mod ??= m;
        return m.fetch(req);
      });
    }
  };
}
const services = {
  ["ssr"]: lazyService("ssr", () => import("../_ssr/index.mjs"))
};
function fetchService(name, input, init) {
  const service = services[name];
  if (!service) throw HTTPError.status(404);
  return Promise.resolve(service.fetch(toRequest(input, init)));
}
function ssrRenderer(event) {
  return fetchService("ssr", event.req);
}
export {
  ssrRenderer as default
};
