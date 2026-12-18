import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { a as useQuery, b as useQueryClient, u as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { B as Button } from "./button-qvJpUJMM.mjs";
import { L as Label, I as Input } from "./ListingFormDialog-BSMUqhug.mjs";
import { useAppStore, apiClient } from "./router-WmYntewz.mjs";
import { l as Building2, aL as UserPlus } from "../_libs/lucide-react.mjs";
function OrgSwitcher({ orgs }) {
  if (!orgs.active) return null;
  if (orgs.organizations.length === 1) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--pc-border)] bg-white px-3 text-sm font-medium", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Building2, { className: "h-4 w-4 text-[var(--pc-text-3)]" }),
      orgs.active.name,
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded bg-[var(--pc-hover)] px-1.5 py-0.5 text-[11px] capitalize text-[var(--pc-text-2)]", children: orgs.active.role })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--pc-border)] bg-white px-3 text-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Building2, { className: "h-4 w-4 text-[var(--pc-text-3)]" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Organization" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "select",
      {
        value: orgs.active.organizationId,
        onChange: (e) => orgs.select(e.target.value),
        className: "bg-transparent font-medium outline-none",
        children: orgs.organizations.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: o.organizationId, children: [
          o.name,
          " (",
          o.role,
          ")"
        ] }, o.organizationId))
      }
    )
  ] });
}
const ACTIVE_ORG_KEY = "falcon-active-org";
const RANK = { viewer: 0, editor: 1, admin: 2, owner: 3 };
const atLeast = (role, minimum) => !!role && RANK[role] >= RANK[minimum];
function useOrganizations() {
  const { user } = useAppStore();
  const query = useQuery({
    queryKey: ["my-organizations", user?.id],
    queryFn: async () => (await apiClient.getMyOrganizations()).organizations,
    enabled: !!user,
    staleTime: 6e4
  });
  const organizations = query.data ?? [];
  const [activeId, setActiveId] = reactExports.useState(
    () => typeof window === "undefined" ? null : localStorage.getItem(ACTIVE_ORG_KEY)
  );
  const active = organizations.find((o) => o.organizationId === activeId) ?? organizations[0] ?? null;
  reactExports.useEffect(() => {
    if (active && active.organizationId !== activeId) setActiveId(active.organizationId);
  }, [active, activeId]);
  const select = (id) => {
    setActiveId(id);
    localStorage.setItem(ACTIVE_ORG_KEY, id);
  };
  return {
    organizations,
    active,
    select,
    isLoading: query.isLoading,
    canEdit: atLeast(active?.role, "editor"),
    canManageTeam: atLeast(active?.role, "admin")
  };
}
const ROLE_INFO = {
  owner: "Everything, including other owners",
  admin: "Manage the team and all listings",
  editor: "Edit listings, prices and live status",
  viewer: "See listings and stats only"
};
const ROLES = ["owner", "admin", "editor", "viewer"];
function TeamManager({ org }) {
  const { user } = useAppStore();
  const queryClient = useQueryClient();
  const [email, setEmail] = reactExports.useState("");
  const [role, setRole] = reactExports.useState("editor");
  const canManage = atLeast(org.role, "admin");
  const isOwner = org.role === "owner";
  const key = ["org-members", org.organizationId];
  const members = useQuery({
    queryKey: key,
    queryFn: async () => (await apiClient.getOrganizationMembers(org.organizationId)).members
  });
  const onError = (err) => toast.error(err instanceof Error ? err.message : "Something went wrong");
  const add = useMutation({
    mutationFn: () => apiClient.addOrganizationMember(org.organizationId, email.trim(), role),
    onSuccess: (res) => {
      queryClient.setQueryData(key, res.members);
      toast.success(`${email.trim()} added as ${role}`);
      setEmail("");
    },
    onError
  });
  const change = useMutation({
    mutationFn: ({ userId, next }) => apiClient.changeMemberRole(org.organizationId, userId, next),
    onSuccess: (res) => {
      queryClient.setQueryData(key, res.members);
      toast.success("Role updated");
    },
    onError
  });
  const remove = useMutation({
    mutationFn: (userId) => apiClient.removeMember(org.organizationId, userId),
    onSuccess: (_res, userId) => {
      void queryClient.invalidateQueries({ queryKey: key });
      if (userId === user?.id)
        void queryClient.invalidateQueries({ queryKey: ["my-organizations"] });
      toast.success(userId === user?.id ? "You left the organization" : "Member removed");
    },
    onError
  });
  const assignable = ROLES.filter((r) => r !== "owner" || isOwner);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
    canManage && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "form",
      {
        onSubmit: (e) => {
          e.preventDefault();
          if (email.trim()) add.mutate();
        },
        className: "grid gap-3 rounded-xl border p-4 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-end",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "team-email", children: "Add someone by email" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "team-email",
                type: "email",
                value: email,
                onChange: (e) => setEmail(e.target.value),
                placeholder: "colleague@example.com",
                className: "mt-1"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "team-role", children: "Role" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "select",
              {
                id: "team-role",
                value: role,
                onChange: (e) => setRole(e.target.value),
                className: "mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm capitalize",
                children: assignable.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: r, children: r }, r))
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "submit", disabled: !email.trim() || add.isPending, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(UserPlus, { className: "h-4 w-4" }),
            " Add"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground sm:col-span-3", children: [
            "They need an account first. ",
            ROLE_INFO[role],
            "."
          ] })
        ]
      }
    ),
    members.isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Loading team…" }) : members.isError ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: "Couldn't load the team. Is the API running?" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "divide-y rounded-xl border", children: (members.data ?? []).map((m) => {
      const me = m.userId === user?.id;
      const canEditThis = canManage && !me && (m.role !== "owner" || isOwner);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex flex-wrap items-center gap-3 px-4 py-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary", children: m.name.slice(0, 1).toUpperCase() }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-medium", children: [
            m.name,
            me && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-1.5 text-xs text-muted-foreground", children: "(you)" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-xs text-muted-foreground", children: m.email })
        ] }),
        canEditThis ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          "select",
          {
            value: m.role,
            onChange: (e) => change.mutate({ userId: m.userId, next: e.target.value }),
            "aria-label": `Role for ${m.name}`,
            className: "h-9 rounded-lg border border-input bg-background px-2 text-sm capitalize",
            children: assignable.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: r, children: r }, r))
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: "rounded-full bg-muted px-2.5 py-1 text-xs font-medium capitalize",
            title: ROLE_INFO[m.role],
            children: m.role
          }
        ),
        (canEditThis || me) && /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: () => {
              const msg = me ? `Leave ${org.name}? You'll lose access to its listings.` : `Remove ${m.name} from ${org.name}?`;
              if (window.confirm(msg)) remove.mutate(m.userId);
            },
            children: me ? "Leave" : "Remove"
          }
        )
      ] }, m.userId);
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("dl", { className: "grid gap-2 text-xs text-muted-foreground sm:grid-cols-2", children: ROLES.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("dt", { className: "inline font-semibold capitalize text-foreground", children: [
        r,
        ": "
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "inline", children: ROLE_INFO[r] })
    ] }, r)) })
  ] });
}
export {
  OrgSwitcher as O,
  TeamManager as T,
  useOrganizations as u
};
