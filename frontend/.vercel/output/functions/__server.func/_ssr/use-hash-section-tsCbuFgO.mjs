import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link, d as useNavigate } from "../_libs/tanstack__react-router.mjs";
import { _ as _e } from "../_libs/cmdk.mjs";
import { g as TooltipProvider, i as cn, T as Tooltip, h as TooltipTrigger, f as TooltipContent, D as DropdownMenu, e as DropdownMenuTrigger, a as DropdownMenuContent, c as DropdownMenuLabel, d as DropdownMenuSeparator, b as DropdownMenuItem } from "./dropdown-menu-YJIo7UPg.mjs";
import { D as Dialog, a as DialogContent } from "./dialog-B8x3ZpEH.mjs";
import { R as Root, P as Portal, a as Content, C as Close, T as Title, O as Overlay, D as Description } from "../_libs/radix-ui__react-dialog.mjs";
import { c as cva } from "../_libs/class-variance-authority.mjs";
import { A as AuthForm } from "./AuthForm-FzsZA6cF.mjs";
import { R as RoleLoginPanel } from "./RoleLoginPanel-Bi8Qmo-1.mjs";
import { useAppStore, BRAND } from "./router-WmYntewz.mjs";
import { d as dashboardPathFor, D as DASHBOARD_LABEL } from "./dashboard-routes-CUIWJPi0.mjs";
import { ai as PanelLeftOpen, ah as PanelLeftClose, as as Search, aB as Sun, ae as Moon, T as Globe, d as ArrowLeft, a6 as LogOut, t as ChevronDown, aU as X } from "../_libs/lucide-react.mjs";
const Command = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  _e,
  {
    ref,
    className: cn(
      "flex h-full w-full flex-col overflow-hidden rounded-md bg-popover text-popover-foreground",
      className
    ),
    ...props
  }
));
Command.displayName = _e.displayName;
const CommandDialog = ({ children, ...props }) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { ...props, children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogContent, { className: "overflow-hidden p-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Command, { className: "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5", children }) }) });
};
const CommandInput = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center border-b px-3", "cmdk-input-wrapper": "", children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "mr-2 h-4 w-4 shrink-0 opacity-50" }),
  /* @__PURE__ */ jsxRuntimeExports.jsx(
    _e.Input,
    {
      ref,
      className: cn(
        "flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
        className
      ),
      ...props
    }
  )
] }));
CommandInput.displayName = _e.Input.displayName;
const CommandList = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  _e.List,
  {
    ref,
    className: cn("max-h-[300px] overflow-y-auto overflow-x-hidden", className),
    ...props
  }
));
CommandList.displayName = _e.List.displayName;
const CommandEmpty = reactExports.forwardRef((props, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(_e.Empty, { ref, className: "py-6 text-center text-sm", ...props }));
CommandEmpty.displayName = _e.Empty.displayName;
const CommandGroup = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  _e.Group,
  {
    ref,
    className: cn(
      "overflow-hidden p-1 text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground",
      className
    ),
    ...props
  }
));
CommandGroup.displayName = _e.Group.displayName;
const CommandSeparator = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  _e.Separator,
  {
    ref,
    className: cn("-mx-1 h-px bg-border", className),
    ...props
  }
));
CommandSeparator.displayName = _e.Separator.displayName;
const CommandItem = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  _e.Item,
  {
    ref,
    className: cn(
      "relative flex cursor-default gap-2 select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[disabled=true]:pointer-events-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
      className
    ),
    ...props
  }
));
CommandItem.displayName = _e.Item.displayName;
const Sheet = Root;
const SheetPortal = Portal;
const SheetOverlay = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  Overlay,
  {
    className: cn(
      "fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    ),
    ...props,
    ref
  }
));
SheetOverlay.displayName = Overlay.displayName;
const sheetVariants = cva(
  "fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out",
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
        bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
        left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
        right: "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm"
      }
    },
    defaultVariants: {
      side: "right"
    }
  }
);
const SheetContent = reactExports.forwardRef(({ side = "right", className, children, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SheetPortal, { children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx(SheetOverlay, {}),
  /* @__PURE__ */ jsxRuntimeExports.jsxs(Content, { ref, className: cn(sheetVariants({ side }), className), ...props, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Close, { className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Close" })
    ] }),
    children
  ] })
] }));
SheetContent.displayName = Content.displayName;
const SheetTitle = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  Title,
  {
    ref,
    className: cn("text-lg font-semibold text-foreground", className),
    ...props
  }
));
SheetTitle.displayName = Title.displayName;
const SheetDescription = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  Description,
  {
    ref,
    className: cn("text-sm text-muted-foreground", className),
    ...props
  }
));
SheetDescription.displayName = Description.displayName;
const KEY = "portal-theme";
const EVENT = "portal-theme-change";
function read() {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem(KEY) === "dark" ? "dark" : "light";
}
function subscribe(onChange) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
function useDashboardTheme() {
  const theme = reactExports.useSyncExternalStore(subscribe, read, () => "light");
  const setTheme = reactExports.useCallback((next) => {
    window.localStorage.setItem(KEY, next);
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [theme, setTheme];
}
const useIsoLayoutEffect = typeof window === "undefined" ? reactExports.useEffect : reactExports.useLayoutEffect;
function useApplyDashboardTheme(theme) {
  const { theme: siteTheme } = useAppStore();
  const apply = reactExports.useCallback(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  useIsoLayoutEffect(apply, [apply, siteTheme]);
  reactExports.useEffect(apply, [apply, siteTheme]);
  reactExports.useEffect(
    () => () => {
      const dark = siteTheme === "dark" || siteTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", dark);
    },
    [siteTheme]
  );
}
function PortalDashboardShell({
  brand,
  title,
  subtitle,
  userName,
  userEmail,
  icon: Icon,
  navItems,
  activeHref,
  onNavigate,
  actions,
  onSignOut,
  sidebarTheme = "dark",
  sidebarFooter,
  children
}) {
  const light = sidebarTheme === "light";
  const sb = light ? {
    aside: "border-r border-[var(--pc-border)] bg-[var(--pc-surface)] text-[var(--pc-text)]",
    logo: "border-[var(--pc-border-soft)] text-[var(--pc-text)]",
    logoMark: "bg-primary text-primary-foreground",
    logoSub: "text-[var(--pc-text-3)]",
    group: "text-[var(--pc-text-3)] hover:text-[var(--pc-text-2)]",
    item: "text-[var(--pc-text-2)] hover:bg-[var(--pc-hover)] hover:text-[var(--pc-text)]",
    active: "bg-primary/10 font-semibold text-primary",
    bar: "bg-primary",
    divider: "border-[var(--pc-border-soft)]",
    name: "text-[var(--pc-text)]",
    sub: "text-[var(--pc-text-3)]",
    avatar: "bg-primary text-primary-foreground"
  } : {
    aside: "bg-[#001529] text-white",
    logo: "border-white/10 text-white",
    logoMark: "bg-[#1677ff] text-white",
    logoSub: "text-white/45",
    group: "text-white/40 hover:text-white/70",
    item: "text-white/70 hover:bg-white/[0.06] hover:text-white",
    active: "bg-[#1677ff] font-medium text-white",
    bar: "bg-white",
    divider: "border-white/10",
    name: "text-white",
    sub: "text-white/45",
    avatar: "bg-[#1677ff] text-white"
  };
  const navigate = useNavigate();
  const [dashTheme, setDashTheme] = useDashboardTheme();
  useApplyDashboardTheme(dashTheme);
  const [collapsed, setCollapsedState] = reactExports.useState(false);
  reactExports.useEffect(() => {
    setCollapsedState(localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);
  const setCollapsed = (next) => {
    setCollapsedState(next);
    localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
  };
  const [mobileOpen, setMobileOpen] = reactExports.useState(false);
  const [paletteOpen, setPaletteOpen] = reactExports.useState(false);
  const [closedGroups, setClosedGroups] = reactExports.useState(/* @__PURE__ */ new Set());
  const activeItem = navItems.find((n) => n.href === activeHref) ?? navItems[0];
  reactExports.useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const go = (item) => {
    setMobileOpen(false);
    if (onNavigate) onNavigate(item);
    else window.location.hash = item.href;
  };
  const groups = [];
  for (const item of navItems) {
    const last = groups[groups.length - 1];
    if (last && last.name === item.group) last.items.push(item);
    else groups.push({ name: item.group, items: [item] });
  }
  const toggleGroup = (name) => setClosedGroups((prev) => {
    const next = new Set(prev);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    return next;
  });
  const renderMenu = (mini) => /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { className: "flex-1 space-y-3 overflow-y-auto py-3", "aria-label": `${brand} navigation`, children: groups.map((group, gi) => {
    const open = !group.name || mini || !closedGroups.has(group.name);
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      group.name && !mini && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => toggleGroup(group.name),
          "aria-expanded": open,
          className: cn(
            "mx-3 mb-1 flex h-7 w-[calc(100%-24px)] items-center gap-2 rounded-md px-3 text-left text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors",
            sb.group
          ),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-1", children: group.name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ChevronDown,
              {
                className: cn("h-3.5 w-3.5 transition-transform", !open && "-rotate-90")
              }
            )
          ]
        }
      ),
      group.name && mini && gi > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("mx-5 mb-2 border-t", sb.divider), "aria-hidden": true }),
      open && group.items.map((item) => {
        const active = item.href === activeItem?.href;
        const ItemIcon = item.icon;
        const button = /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => go(item),
            "aria-current": active ? "page" : void 0,
            className: cn(
              "relative mx-3 mb-0.5 flex h-9 w-[calc(100%-24px)] items-center gap-3 rounded-lg text-left text-sm transition-colors",
              mini ? "justify-center px-0" : "px-3",
              active ? sb.active : sb.item
            ),
            children: [
              active && !mini && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: cn(
                    "absolute top-1.5 bottom-1.5 -left-3 w-[3px] rounded-r-full",
                    sb.bar
                  ),
                  "aria-hidden": true
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(ItemIcon, { className: "h-4 w-4 shrink-0" }),
              !mini && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-1 truncate", children: item.label }),
              item.badge ? mini ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: "absolute top-1.5 right-2.5 h-2 w-2 rounded-full bg-[#ff4d4f]",
                  "aria-label": `${item.badge} waiting`
                }
              ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: "min-w-5 rounded-full bg-[#ff4d4f] px-1.5 text-center text-xs leading-5 text-white tabular-nums",
                  "aria-label": `${item.badge} waiting`,
                  children: item.badge
                }
              ) : null
            ]
          },
          item.href
        );
        return mini ? /* @__PURE__ */ jsxRuntimeExports.jsxs(Tooltip, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipTrigger, { asChild: true, children: button }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipContent, { side: "right", children: item.label })
        ] }, item.href) : button;
      })
    ] }, group.name ?? `g${gi}`);
  }) });
  const logo = (mini) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Link,
    {
      to: "/",
      className: cn(
        "flex h-[60px] shrink-0 items-center gap-2 border-b px-4",
        sb.logo,
        mini && "justify-center px-0"
      ),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("grid h-7 w-7 shrink-0 place-items-center rounded-md", sb.logoMark), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-4 w-4" }) }),
        !mini && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 truncate", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-base font-semibold tracking-[-0.01em]", children: BRAND }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("ml-1.5 text-xs", sb.logoSub), children: brand })
        ] })
      ]
    }
  );
  const initial = userName.trim().charAt(0).toUpperCase() || "?";
  const footer = (mini) => {
    const cls = cn(
      "mx-3 flex h-9 w-[calc(100%-24px)] items-center gap-3 rounded-lg text-left text-sm transition-colors",
      mini ? "justify-center px-0" : "px-3",
      sb.item
    );
    const withTip = (label, el) => mini ? /* @__PURE__ */ jsxRuntimeExports.jsxs(Tooltip, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipTrigger, { asChild: true, children: el }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipContent, { side: "right", children: label })
    ] }, label) : el;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: cn("space-y-0.5 border-t py-3", sb.divider), children: [
      (sidebarFooter ?? []).map(
        (l) => withTip(
          l.label,
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: l.to, className: cls, onClick: () => setMobileOpen(false), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(l.icon, { className: "h-4 w-4 shrink-0" }),
            !mini && l.label
          ] }, l.label)
        )
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: cn(
            "mx-3 mt-1 flex items-center gap-3 rounded-lg py-2",
            mini ? "justify-center" : "px-3"
          ),
          children: [
            withTip(
              mini ? "Sign out" : userName,
              mini ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onSignOut,
                  "aria-label": "Sign out",
                  className: cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold",
                    sb.avatar
                  ),
                  children: initial
                },
                "signout"
              ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold",
                    sb.avatar
                  ),
                  "aria-hidden": true,
                  children: initial
                },
                "avatar"
              )
            ),
            !mini && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 flex-1 leading-tight", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("block truncate text-sm font-medium", sb.name), children: userName }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("block truncate text-xs", sb.sub), children: userEmail })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(Tooltip, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onSignOut,
                    "aria-label": "Sign out",
                    className: cn("grid h-8 w-8 shrink-0 place-items-center rounded-md", sb.item),
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { className: "h-4 w-4" })
                  }
                ) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipContent, { children: "Sign out" })
              ] })
            ] })
          ]
        }
      )
    ] });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipProvider, { delayDuration: 150, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "portal-colony flex min-h-dvh bg-[var(--pc-bg)] text-sm text-[var(--pc-text)]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "aside",
      {
        className: cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col transition-[width] duration-200 lg:flex",
          sb.aside,
          collapsed ? "w-[72px]" : "w-[248px]"
        ),
        children: [
          logo(collapsed),
          renderMenu(collapsed),
          footer(collapsed)
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sheet, { open: mobileOpen, onOpenChange: setMobileOpen, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      SheetContent,
      {
        side: "left",
        className: cn(
          "portal-colony flex w-[248px] flex-col border-0 p-0",
          sb.aside,
          !light && "[&>button]:text-white"
        ),
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(SheetTitle, { className: "sr-only", children: [
            brand,
            " navigation"
          ] }),
          logo(false),
          renderMenu(false),
          footer(false)
        ]
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex min-w-0 flex-1 flex-col", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "sticky top-0 z-20 flex h-[60px] items-center gap-3 border-b border-[var(--pc-border)] bg-[var(--pc-surface)]/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-[var(--pc-surface)]/75 sm:px-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            "aria-label": "Toggle sidebar",
            "aria-expanded": !collapsed,
            onClick: () => {
              if (window.matchMedia("(min-width: 1024px)").matches) setCollapsed(!collapsed);
              else setMobileOpen(true);
            },
            className: "grid h-8 w-8 place-items-center rounded-md text-[var(--pc-text-2)] hover:bg-[var(--pc-hover)]",
            children: collapsed ? /* @__PURE__ */ jsxRuntimeExports.jsx(PanelLeftOpen, { className: "h-[18px] w-[18px]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(PanelLeftClose, { className: "h-[18px] w-[18px]" })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { "aria-label": "Breadcrumb", className: "hidden min-w-0 text-sm sm:block", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("ol", { className: "flex items-center gap-2 text-[var(--pc-text-3)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: brand }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { "aria-hidden": true, children: "/" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { className: "truncate text-[var(--pc-text)]", "aria-current": "page", children: activeItem?.label ?? title })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setPaletteOpen(true),
            "aria-label": "Open search",
            className: cn(
              "h-8 items-center gap-2 rounded-md px-2.5 text-sm text-[var(--pc-text-3)] hover:bg-[var(--pc-hover)]",
              light ? "hidden" : "inline-flex"
            ),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "h-4 w-4" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden md:inline", children: "Search…" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("kbd", { className: "hidden rounded border border-[var(--pc-border)] bg-[var(--pc-bg)] px-1.5 font-mono text-[11px] md:inline", children: "⌘K" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Tooltip, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setDashTheme(dashTheme === "dark" ? "light" : "dark"),
              "aria-label": dashTheme === "dark" ? "Switch to light mode" : "Switch to dark mode",
              className: "grid h-8 w-8 place-items-center rounded-md text-[var(--pc-text-2)] hover:bg-[var(--pc-hover)]",
              children: dashTheme === "dark" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "h-[18px] w-[18px]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "h-[18px] w-[18px]" })
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipContent, { children: dashTheme === "dark" ? "Light mode" : "Dark mode" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Tooltip, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Link,
            {
              to: "/",
              "aria-label": "Public site",
              className: "grid h-8 w-8 place-items-center rounded-md text-[var(--pc-text-2)] hover:bg-[var(--pc-hover)]",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: "h-[18px] w-[18px]" })
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipContent, { children: "Public site" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenu, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              "aria-label": "Account menu",
              className: cn(
                "ml-1 grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full text-sm font-semibold",
                sb.avatar
              ),
              children: initial
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuContent, { align: "end", className: "w-56", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuLabel, { className: "font-normal", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold", children: userName }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-xs text-[var(--pc-text-3)]", children: userEmail })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuSeparator, {}),
            /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuItem, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-4 w-4" }),
              " Public site"
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuItem, { onSelect: onSignOut, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { className: "h-4 w-4" }),
              " Sign out"
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { id: "main", className: "mx-auto w-full max-w-[1600px] p-4 sm:p-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "mb-6 flex flex-wrap items-start gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "mb-1 text-2xl font-semibold", children: title }),
            subtitle && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-[68ch] text-[var(--pc-text-2)]", children: subtitle })
          ] }),
          actions && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap items-center gap-2", children: actions })
        ] }),
        children
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(CommandDialog, { open: paletteOpen, onOpenChange: setPaletteOpen, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CommandInput, { placeholder: "Go to…" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CommandList, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CommandEmpty, { children: "Nothing found." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CommandGroup, { heading: "Navigate", children: navItems.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          CommandItem,
          {
            value: `${item.group ?? ""} ${item.label}`,
            onSelect: () => {
              setPaletteOpen(false);
              go(item);
            },
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(item.icon, {}),
              " ",
              item.label,
              item.badge ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-auto text-xs text-[var(--pc-text-3)]", children: [
                item.badge,
                " waiting"
              ] }) : null
            ]
          },
          item.href
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CommandGroup, { heading: "Account", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            CommandItem,
            {
              onSelect: () => {
                setPaletteOpen(false);
                void navigate({ to: "/" });
              },
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, {}),
                " Public site"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            CommandItem,
            {
              onSelect: () => {
                setPaletteOpen(false);
                onSignOut();
              },
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, {}),
                " Sign out"
              ]
            }
          )
        ] })
      ] })
    ] })
  ] }) });
}
const COLLAPSE_KEY = "portal-sidebar-collapsed";
function PortalAccessGate({
  brand,
  title,
  description,
  loginTo,
  loginLabel,
  icon: Icon
}) {
  const { user } = useAppStore();
  const home = user ? dashboardPathFor(user.role) : null;
  if (!user) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-md", children: loginTo === "/admin-login" ? /* @__PURE__ */ jsxRuntimeExports.jsx(RoleLoginPanel, { portal: "admin", variant: "web", redirectTo: "/admin", showHeader: false }) : /* @__PURE__ */ jsxRuntimeExports.jsx(AuthForm, {}) }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(CenteredCard, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-6 w-6" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "mt-4 text-center font-display text-2xl font-bold tracking-tight", children: title }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1.5 text-center text-sm text-muted-foreground", children: description }),
    home ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-6 rounded-xl bg-secondary px-4 py-3 text-center text-sm", children: [
        "You're signed in as ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: user.name }),
        ", which doesn't have",
        " ",
        brand.toLowerCase(),
        " access."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Link,
        {
          to: home,
          className: "mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:brightness-110",
          children: [
            "Go to ",
            DASHBOARD_LABEL[home].toLowerCase()
          ]
        }
      )
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
      Link,
      {
        to: loginTo,
        className: "mt-6 flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:brightness-110",
        children: loginLabel
      }
    )
  ] });
}
function CenteredCard({ children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-md", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-3xl border border-border bg-card p-7 shadow-xl shadow-black/5 sm:p-8", children: [
    children,
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6 border-t border-border pt-5 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Link,
      {
        to: "/",
        className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-4 w-4" }),
          " Back to ",
          BRAND
        ]
      }
    ) })
  ] }) }) });
}
function useHashSection(sections) {
  const [active, setActive] = reactExports.useState(sections[0]);
  const key = sections.join("|");
  reactExports.useEffect(() => {
    const read2 = () => {
      const h = window.location.hash;
      if (key.split("|").includes(h)) setActive(h);
    };
    read2();
    window.addEventListener("hashchange", read2);
    return () => window.removeEventListener("hashchange", read2);
  }, [key]);
  const go = reactExports.useCallback((href) => {
    setActive(href);
    window.history.replaceState(null, "", href);
  }, []);
  return [active, go];
}
export {
  PortalAccessGate as P,
  PortalDashboardShell as a,
  useHashSection as b,
  useDashboardTheme as u
};
