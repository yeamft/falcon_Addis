function dashboardPathFor(role) {
  switch (role) {
    case "admin":
      return "/admin";
    case "business":
      return "/business";
    case "organizer":
      return "/organizer";
    case "scout":
      return "/scout";
    default:
      return "/dashboard";
  }
}
const DASHBOARD_LABEL = {
  "/dashboard": "My dashboard",
  "/admin": "Admin dashboard",
  "/business": "Business dashboard",
  "/organizer": "Organizer dashboard",
  "/scout": "Scout dashboard"
};
export {
  DASHBOARD_LABEL as D,
  dashboardPathFor as d
};
