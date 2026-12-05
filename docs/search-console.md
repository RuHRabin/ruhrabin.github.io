# Getting ruhrbin.site into Google and Bing

This file is not part of the website. It is a checklist for Rakib Ul Hasan Rabin to do by hand, once, after the sitemap changes are live.

## 1. Google Search Console: add the domain

1. Open https://search.google.com/search-console and sign in with your Google account.
2. Click **Add property** and choose **Domain** (the left box, not "URL prefix").
3. Type `ruhrbin.site` and click **Continue**.
4. Google shows a TXT record like `google-site-verification=abc123...`. Copy it.
5. In your domain registrar's DNS settings for `ruhrbin.site`, add a new record:
   - Type: `TXT`
   - Name / Host: `@` (or leave it empty, depending on the registrar)
   - Value: the text you copied
   - TTL: the default
6. Back in Search Console, click **Verify**. If it fails, wait 10–60 minutes and try again; DNS takes time to spread.

A Domain property covers every subdomain and path, so `ruhrbin.site`, `ruhrbin.site/Science/` and `check.ruhrbin.site` are all included with one verification.

## 2. Submit the sitemaps

In Search Console, open **Sitemaps** (left menu) and submit each of these, one at a time:

- `https://ruhrbin.site/sitemap-index.xml`
- `https://ruhrbin.site/Science/sitemap.xml`
- `https://check.ruhrbin.site/sitemap.xml`

The first one already points to the Science sitemap, but submitting it on its own lets you see its status separately. "Couldn't fetch" right after submitting is normal; check again the next day.

## 3. Ask Google to index the main pages

Open **URL inspection** (the search bar at the top), paste each URL, wait for the result, then click **Request indexing**:

- `https://ruhrbin.site/`
- `https://ruhrbin.site/work`
- `https://ruhrbin.site/projects/fixlist`
- `https://ruhrbin.site/projects/gargantua`
- `https://ruhrbin.site/projects/earthpulse`
- `https://ruhrbin.site/projects/driving-school-3d`
- `https://ruhrbin.site/projects/science`
- `https://check.ruhrbin.site/`

Google allows only a small number of these requests per day. If it says the quota is used up, do the rest tomorrow.

## 4. Bing Webmaster Tools (also feeds DuckDuckGo, Yahoo and ChatGPT search)

1. Open https://www.bing.com/webmasters and sign in.
2. Choose **Import from Google Search Console**, allow access, and select `ruhrbin.site`. This copies the verification and the sitemaps.
3. If the import is not offered, add the site by hand, verify it with the DNS option, and submit the same three sitemaps.
4. Optional: under **URL Submission**, submit the same eight URLs as in step 3.

## 5. What to check after a week or two

- **Pages** report (Indexing → Pages): how many pages are indexed, and the reason for any that are not.
- **Performance** report: which searches show your pages. Searching your own name should find the home page.
- If a page shows "Duplicate, Google chose different canonical", tell Claude which URL; it usually means an old `ruhrabin.github.io` address is still linked somewhere.

## Known follow-up

`driving-school-3d` still sets its canonical URL, share image and sitemap to `ruhrabin.github.io`. That is fixed in that repo's own pull request (the README step). Until then Google may list the github.io address for it.
