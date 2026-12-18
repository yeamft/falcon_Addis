function isRated(d) {
  return d.reviewCount > 0;
}
function ratingText(d) {
  return isRated(d) ? d.rating.toFixed(1) : "New";
}
export {
  isRated as i,
  ratingText as r
};
