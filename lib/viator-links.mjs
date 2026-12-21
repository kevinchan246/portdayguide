// A destination catalogue is shared by every port. Viator applies this identifier
// to its destination links, separately from each product search's own campaign.
export const DIRECTORY_CAMPAIGN = "pdg-destination-links";
export const PARTNER_ID = "P00311056";

export function parsePartnerUrl(href) {
  try {
    const url = new URL(href);
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
      !/(^|\.)viator\.com$/i.test(url.hostname)) return null;
    const ids = url.searchParams.getAll("pid");
    const campaigns = url.searchParams.getAll("campaign");
    if (ids.length !== 1 || !ids[0].trim() || campaigns.length > 1) return null;
    return url;
  } catch {
    return null;
  }
}

export function matchesCampaign(href, campaign) {
  const params = parsePartnerUrl(href)?.searchParams;
  return Boolean(params && params.get("pid") === PARTNER_ID && params.get("campaign") === campaign);
}
