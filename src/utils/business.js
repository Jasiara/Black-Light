export const tagsOf = (business) =>
  Array.isArray(business.community_tags) ? business.community_tags : [];

// Seed listings use generic Unsplash pictures shared by several businesses.
// Those are replaced by the category picture; a business's own photo is kept.
export const ownPhoto = (business) => {
  const url = business.image_url;
  return url && !url.includes('images.unsplash.com') ? url : null;
};

export const websiteUrl = (business) => {
  const url = business.website?.trim();
  if (!url) return null;
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

export const cityLine = (business) =>
  `${business.city}, ${business.state} ${business.zip_code || ''}`.trim();

export const directionsUrl = (business) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${business.name}, ${business.address}, ${cityLine(business)}`
  )}`;

// Every word has to appear somewhere in the listing.
export const matchesSearch = (business, query) => {
  const text = [
    business.name, business.category, business.description, business.address,
    business.city, business.zip_code, ...tagsOf(business),
  ].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => text.includes(word));
};

const sortName = (business) => business.name.replace(/^[^\p{L}\p{N}]+/u, '');
export const byName = (a, b) => sortName(a).localeCompare(sortName(b));
