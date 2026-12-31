import { canonicalPortSlug } from "@/lib/seo";
import { portProfiles } from "@/lib/shorepath";

export const destinations = Object.values(portProfiles).map(({name,slug,country,region})=>({name,slug:canonicalPortSlug(slug),country,region}));
