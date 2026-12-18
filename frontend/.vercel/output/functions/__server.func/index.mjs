globalThis.__nitro_main__ = import.meta.url;
import { c as NodeResponse } from "./_libs/srvx.mjs";
import { d as defineHandler, a as HTTPError, e as defineLazyEventHandler, t as toEventHandler, h as headers, H as H3Core, m as memoizeRouteRulesMatcher, b as createMatcherFromFind, c as composeMiddleware } from "./_libs/h3.mjs";
import "node:stream";
import "./_libs/rou3.mjs";
if (globalThis.Response !== NodeResponse) globalThis.Response = NodeResponse;
var static_missing_default = defineHandler(() => {
  throw new HTTPError({
    status: 404,
    headers: { "cache-control": "no-store" }
  });
});
const findRouteRules = /* @__PURE__ */ (() => {
  const $0 = { route: "/assets/**", rank: 0, rules: [{ name: "headers", route: "/assets/**", handler: headers, options: { "cache-control": "public, max-age=31536000, immutable" } }] };
  return (m, p) => {
    let r = [];
    if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
    let s = p.split("/");
    let l = s.length;
    let _w;
    if (l > 1) {
      if (s[1] === "assets") {
        r.push(l > 2 ? { data: $0, params: { "0": _w = p.slice(8), _: _w } } : { data: $0, params: {} });
      }
    }
    return r.reverse();
  };
})();
const _lazy_be37a2e559beb2bf = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
const findRoute = /* @__PURE__ */ (() => {
  const data = { route: "/**", handler: _lazy_be37a2e559beb2bf };
  return ((_m, p) => {
    if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
    const w = p.slice(1);
    return { data, params: w ? { "0": w, _: w } : {} };
  });
})();
const findRoutedMiddleware = /* @__PURE__ */ (() => {
  const $0 = toEventHandler(static_missing_default), $1 = (s, c, e) => {
    for (; c < e; c++) if (!s[c]) return false;
    return true;
  };
  return (m, p) => {
    let r = [];
    if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
    let s = p.split("/");
    let l = s.length;
    if (l > 1) {
      if (s[1] === "assets") {
        if (m === "GET") {
          if (l > 2 && $1(s, 2, l)) r.push({ data: $0, params: { "path": p.slice(8) } });
        } else if (m === "HEAD") {
          if (l > 2 && $1(s, 2, l)) r.push({ data: $0, params: { "path": p.slice(8) } });
        }
      }
    }
    return r.reverse();
  };
})();
function createErrorHeaders(error, event, unhandled) {
  const headers2 = new Headers(unhandled ? {} : error.headers);
  const errHeaders = event.res?.errHeaders;
  if (errHeaders) for (const [name, value] of errHeaders) if (name === "set-cookie") headers2.append(name, value);
  else headers2.set(name, value);
  return headers2;
}
const errorHandler$1 = (error, event) => {
  const res = defaultHandler(error, event);
  return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
  const unhandled = error.unhandled ?? !HTTPError.isError(error);
  const { status = 500, statusText = "" } = unhandled ? {} : error;
  if (status === 404) {
    const url = event.url || new URL(event.req.url);
    const baseURL = "/";
    if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) {
      const path = url.pathname === baseURL.slice(0, -1) ? "" : url.pathname.slice(1);
      return {
        status: 302,
        headers: new Headers({ location: `${baseURL}${path}${url.search}` })
      };
    }
  }
  const headers2 = createErrorHeaders(error, event, unhandled);
  headers2.set("content-type", "application/json; charset=utf-8");
  return {
    status,
    statusText,
    headers: headers2,
    body: {
      error: true,
      ...unhandled ? {
        status,
        unhandled: true
      } : typeof error.toJSON === "function" ? error.toJSON() : {
        status,
        statusText,
        message: error.message
      }
    }
  };
}
const errorHandlers = [errorHandler$1];
async function errorHandler(error, event) {
  for (const handler of errorHandlers) {
    try {
      const response = await handler(error, event, { defaultHandler });
      if (response) {
        return response;
      }
    } catch (error2) {
      console.error(error2);
    }
  }
}
function createNitroApp() {
  const captureError = (error, errorCtx) => {
    if (errorCtx?.event) {
      const errors = errorCtx.event.req.context?.nitro?.errors;
      if (errors) {
        errors.push({ error, context: errorCtx });
      }
    }
  };
  const h3App = createH3App({
    onError(error, event) {
      return errorHandler(error, event);
    }
  });
  let appHandler = (req) => {
    req.context ||= {};
    req.context.nitro = req.context.nitro || { errors: [] };
    return h3App.fetch(req);
  };
  return {
    fetch: appHandler,
    h3: h3App,
    hooks: void 0,
    captureError
  };
}
function createH3App(config) {
  const h3App = new H3Core(config);
  h3App["~findRoute"] = (event) => {
    event.context.routeRules = getRouteRules(event.req.method, event.url.pathname).routeRules;
    return findRoute(event.req.method, event.url.pathname);
  };
  h3App["~middleware"].push(createRouteRulesMiddleware());
  h3App["~middleware"].push(createRoutedMiddleware(findRoutedMiddleware));
  h3App["~middleware"].push(createCacheRuleMiddleware());
  return h3App;
}
const APP_ID = "default";
function useNitroApp() {
  let instance = useNitroApp._instance;
  if (instance) return instance;
  instance = useNitroApp._instance = createNitroApp();
  globalThis.__nitro__ = globalThis.__nitro__ || {};
  globalThis.__nitro__[APP_ID] = instance;
  return instance;
}
function getRouteRules(method, pathname) {
  return matchRouteRules(method, pathname);
}
function createRouteRulesMiddleware() {
  const middleware = (event, next) => {
    const { rules, cache } = resolveRouteRuleChains(event.req.method, event.url.pathname);
    if (cache) event[kCacheRule] = cache;
    return rules ? rules(event, next) : next();
  };
  return markUntraced(middleware);
}
function createCacheRuleMiddleware() {
  const middleware = (event, next) => {
    const cache = event[kCacheRule];
    return cache ? cache(event, next) : next();
  };
  return markUntraced(middleware);
}
function createRoutedMiddleware(findRoutedMiddleware2) {
  const root = { children: /* @__PURE__ */ new Map() };
  const middleware = (event, next) => {
    const matched = findRoutedMiddleware2(event.req.method, event.url.pathname);
    if (matched.length === 0) return next();
    event[kRoutedMatches] = matched;
    let node = root;
    for (const { data } of matched) {
      let child = node.children.get(data);
      if (!child) {
        child = { children: /* @__PURE__ */ new Map() };
        node.children.set(data, child);
      }
      node = child;
    }
    return (node.chain ??= composeMiddleware(matched.map(withMiddlewareParams)))(event, next);
  };
  return markUntraced(middleware);
}
let _matchRouteRules;
function matchRouteRules(method, pathname) {
  return (_matchRouteRules ??= memoizeRouteRulesMatcher(createMatcherFromFind(findRouteRules)))(method, pathname);
}
const kCacheRule = /* @__PURE__ */ Symbol("nitro.cacheRule");
const _routeRuleChains = /* @__PURE__ */ new WeakMap();
function resolveRouteRuleChains(method, pathname) {
  const { matchedRules, routeRuleMiddleware } = matchRouteRules(method, pathname);
  if (routeRuleMiddleware.length === 0) return {};
  let chains = _routeRuleChains.get(routeRuleMiddleware);
  if (!chains) {
    const hasCache = !!matchedRules.cache?.handler;
    const rules = hasCache ? routeRuleMiddleware.slice(0, -1) : routeRuleMiddleware;
    chains = {
      rules: rules.length > 0 ? composeMiddleware(rules) : void 0,
      cache: hasCache ? routeRuleMiddleware.at(-1) : void 0
    };
    _routeRuleChains.set(routeRuleMiddleware, chains);
  }
  return chains;
}
const kRoutedMatches = /* @__PURE__ */ Symbol("nitro.routedMatches");
function withMiddlewareParams({ data }, index) {
  return (event, next) => {
    const params = event[kRoutedMatches]?.[index]?.params;
    for (const _ in params) {
      const prev = event.context.middlewareParams;
      event.context.middlewareParams = prev ? {
        ...prev,
        ...params
      } : params;
      break;
    }
    return data(event, next);
  };
}
function markUntraced(middleware) {
  middleware.__traced__ = true;
  return middleware;
}
const ISR_URL_PARAM = "__isr_route";
function isrRouteRewrite(reqUrl, xNowRouteMatches) {
  const queryIndex = reqUrl.indexOf("?");
  const reqParams = queryIndex === -1 ? new URLSearchParams() : new URLSearchParams(reqUrl.slice(queryIndex + 1));
  const isrURL = (xNowRouteMatches ? new URLSearchParams(xNowRouteMatches).get("__isr_route") : null) ?? reqParams.get("__isr_route");
  if (!isrURL?.startsWith("/")) return;
  const { pathname } = new URL(`http://localhost${isrURL}`);
  if (pathname.startsWith("//")) return;
  reqParams.delete(ISR_URL_PARAM);
  return [pathname, reqParams.toString()];
}
const nitroApp = useNitroApp();
var vercel_web_default = { async fetch(req, context) {
  const isrURL = isrRouteRewrite(req.url, req.headers.get("x-now-route-matches"));
  if (isrURL) {
    const { routeRules } = getRouteRules("", isrURL[0]);
    if (routeRules?.isr) req = new Request(new URL(isrURL[0] + (isrURL[1] ? `?${isrURL[1]}` : ""), req.url).href, req);
  }
  req.runtime ??= { name: "vercel" };
  req.runtime.vercel = { context };
  let ip;
  Object.defineProperty(req, "ip", { get() {
    const h = req.headers.get("x-forwarded-for");
    return ip ??= h?.split(",").shift()?.trim();
  } });
  req.waitUntil = context?.waitUntil;
  return nitroApp.fetch(req);
} };
export {
  vercel_web_default as default
};
