const GOOD_FOR_LABEL = {
  couples: "Couples",
  romantic: "Romantic",
  working: "Working",
  family: "Family-friendly",
  birthday: "Birthdays",
  groups: "Groups"
};
const GOOD_FOR = Object.keys(GOOD_FOR_LABEL);
const PARKING_LABEL = {
  none: "No parking",
  street: "Street parking",
  free: "Free parking",
  paid: "Paid parking"
};
const WIFI_LABEL = {
  none: "No Wi-Fi",
  slow: "Slow Wi-Fi",
  good: "Good Wi-Fi",
  fast: "Fast Wi-Fi"
};
function verifiedDate(iso) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(iso));
}
export {
  GOOD_FOR as G,
  PARKING_LABEL as P,
  WIFI_LABEL as W,
  GOOD_FOR_LABEL as a,
  verifiedDate as v
};
