# ALFAIZABLE Learning Hub: SEO audit and changes

Live site: https://alfaizable-learning-hub-two.vercel.app/

## 1. Audit findings (before changes)

| Area | Finding | Status |
|---|---|---|
| Titles | Every page had a title, but several were generic ("About", "Announcements") | Fixed |
| Meta descriptions | Every page had one, but some were short, and gallery text still mentioned clips that do not exist | Fixed |
| Canonical URLs | Missing on all pages | Added |
| Robots meta | Missing | Added (index, follow) |
| robots.txt | Missing | Added, points to sitemap |
| sitemap.xml | Missing | Added, 13 public URLs |
| Open Graph and Twitter cards | Missing | Added on all pages |
| Structured data | Missing | Added Organization, WebSite, WebPage and BreadcrumbList (JSON-LD) on all pages |
| H1 headings | One H1 on every page | OK, no change |
| Image alt text | Static images all have alt text. JS-rendered card images use the item's alt field | OK, no change |
| Admin pages | The admin panel is local only and is not part of the public site | Nothing to hide |

## 2. Files changed or added

- index.html, and pages/*.html (12 files): title, description, canonical, robots, Open Graph, Twitter, JSON-LD
- robots.txt (new)
- sitemap.xml (new, 13 URLs, lastmod 2026-12-24)

No design, content or existing URL was changed.

## 3. Keywords mapped to pages (only where the page content matches)

| Page | Keyword themes used |
|---|---|
| Home | free educational resources for students, online learning resources, business education for students |
| PDF Library | free educational PDFs, business fundamentals |
| Digital Books | educational digital books, digital business education |
| Topics and Lessons | business fundamentals, mathematics learning resources, AI education, data science for beginners, business intelligence learning |
| Articles | business education for students, AI for students |
| Gallery | data visualisation, business education visuals |
| Social Posts | business fundamentals, AI for students |
| Contact, About, Team | brand name and founder name |

Keywords like "entrepreneurship for beginners" appear only where a real lesson or PDF covers it.

## 4. Remaining technical limits (honest)

1. **Article and Book schema is not added.** Articles and books open inside the page through JavaScript, and they have no separate URL. Schema.org Article or Book markup would need one page per article or book. This is a larger change and is recommended as the next step.
2. **Content is rendered by JavaScript.** Google can render JavaScript, but static HTML is more reliable. The fix is a static content list or per-item pages.
3. **Domain.** Canonical URLs use the Vercel address. If you buy a custom domain later, every URL in these files needs updating.
4. **Indexing is not confirmed.** Nothing here proves the site is indexed or ranked. That can only be confirmed in Google Search Console.

## 5. Google Search Console setup (you must do these)

1. Open https://search.google.com/search-console and sign in with your Google account.
2. Click **Add property** and choose **URL prefix**. Enter `https://alfaizable-learning-hub-two.vercel.app/`.
3. Verify ownership. The easiest method is the **HTML tag** option: copy the meta tag Google gives you and send it to me, and I will add it to the head of index.html.
4. After verification, open **Sitemaps** in the left menu, enter `sitemap.xml`, and click **Submit**. Status should show "Success" after some time.
5. Open **URL inspection**, paste the home page URL, and click **Request indexing**. Do this for the main pages.
6. Check **Pages** and **Coverage** after a few days. Errors there are the next things to fix.

## 6. External tasks that need your account access

- [ ] Google Search Console property created and verified
- [ ] Sitemap submitted in Search Console
- [ ] Bing Webmaster Tools (optional): add the same site and submit the sitemap
- [ ] Google Business Profile (optional, only if you have a physical location)
- [ ] Custom domain purchased and connected to Vercel (then update all canonical URLs)
- [ ] Instagram bio links back to the website
