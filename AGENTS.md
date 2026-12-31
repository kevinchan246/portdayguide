# PortdayGuide traffic measurement

For operator and automated checks, keep visits, tool completions and sponsor clicks out of audience statistics.

- Prefer a local build or test fixtures. For authorized checks of the deployed site use a separate review browser. Before visiting content, open /.netlify/functions/pdg-control on the canonical domain, select temporary exclusion and confirm the exclusion indicator. For an automated first navigation, use the #pdg-qa fragment. Check the indicator even if the link contains a ChatGPT source tag. If exclusion cannot be verified, use local tests.
- Send X-PDG-Test with value 1 and User-Agent PDG-QA/1.0 on automated HTTP requests to the site. Do not make test calls against live analytics endpoints. Do not visit or fetch partner destinations for a click test. Inspect the local preview and the in-memory integration tests.
- Keep public links clean. Never add internal flags to public content, social links, affiliate campaigns or sitemaps. Never exclude visitors just because ChatGPT sent them. Keep owner preferences confined to the selected browser.
- When the public sitemap changes, keep lib/pdg/pages.mjs in sync. The built-site test compares both lists. Keep private routes and user-entered data out of measurement.
