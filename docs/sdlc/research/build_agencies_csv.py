"""Builds docs/sdlc/agencies-database.csv from the agency notes collected 18 Nov - 1 Dec 2026.

Run: python docs/sdlc/research/build_agencies_csv.py > docs/sdlc/agencies-database.csv
Every row comes from a note in research_notes/ or docs/business/ (sources in Source_URLs).
"unknown" = not observed. "~" = Claude's estimate. Ratings/claims are the agency's own unless stated.
"""
import csv
import sys
from collections import Counter

U = "unknown"
COLS = ("ID,Tier,Name,Country,City,Website,Instagram,Facebook,TikTok,LinkedIn,Behance_Dribbble,"
        "Rating_Clutch_or_Google,Services,Niches,Pricing_signals,Team_size_est,Notable_clients_or_work,"
        "Site_quality_0_10,Social_quality_0_10,Unique_strengths,Weaknesses,Ideas_to_steal,Source_URLs,Checked_on").split(",")
R = []


def a(tier, name, country, city, web, ig=U, fb=U, tt=U, li=U, be=U, rating=U, svc=U, niche=U,
      price="not published", team=U, clients=U, sq=U, soq=U, strong=U, weak=U, steal=U, src=None, date="2026-11-27"):
    R.append([tier, name, country, city, web, ig, fb, tt, li, be, rating, svc, niche, price, team, clients,
              sq, soq, strong, weak, steal, src or web, date])


KS = "Kosovo"
# ---------------- Tier 1: Kosovo ----------------
a(1, "Hostinkos", KS, "Prishtina", "https://hostinkos.com", fb="facebook.com/hostinkos",
  li="linkedin.com/in/hostinkos (5,637 followers)",
  rating="self-reported 4.9/5 (57 Google), 4.9/5 (139+ Trustpilot)",
  svc="websites, redesign, hosting, domains, email, shops", niche="SMEs",
  price="Web Nisje €390 (3 pages, 1-2 wks); Web Biznes €595 (10 pages, 2-4 wks); custom from €750; 1st year hosting+email incl., then from €7.49/mo",
  team="~5-15", sq="~6", soq="~3", strong="clear 2-tier table with page limits and timelines; anti 'AI-made site' message",
  weak="reads as a hosting/IT company; thin social", steal="page limits + timeline in every package card",
  src="https://hostinkos.com/website-packages-kosova")
a(1, "PorositWeb", KS, "Prishtina", "https://porositweb.com", ig="@porositweb (~1K, 46 posts)", fb="facebook.com/porositweb",
  li="/company/porositweb", rating="self-reported 4.9/5 Google",
  svc="web design, Next.js/.NET dev, e-commerce, SEO, ads, branding, maintenance", niche="SMEs, diaspora",
  price="presentation site from €500 (2-3 wks); business from €1,500 (3-5 wks); shop from €3,000 (4-8 wks); hosting/maintenance extra",
  team="~10", clients="claims 400+ projects since 2014; named testimonials", sq="~6", soq="~4",
  strong="founder message with name and signature; SQ/EN/DE; WhatsApp", weak="'from' prices; low IG output",
  steal="a short signed studio note (no face)", src="https://porositweb.com")
a(1, "Uebkos", KS, "Prishtina", "https://uebkos.com", rating="self-reported 'Excellent, 108 reviews' (platform not named)",
  svc="WordPress/custom sites, e-shops, SEO, hosting", niche="SMEs, diaspora",
  price="website not published; e-shop design €872; hosting €5.99/mo", team="~5-10", clients="claims 500+ businesses",
  sq="~5", strong="states '7 deri në 21 ditë pune' delivery", weak="'#1' superlatives; possibly templated review widget",
  steal="delivery window stated plainly", src="https://uebkos.com/")
a(1, "INIVOS Agency", KS, "Prishtina", "https://www.inivosdc.co", ig="@inivosdc (27.3K, ~507 posts)",
  svc="strategy, web, e-commerce, branding, UI/UX, SEO, Google Ads, social", team="~10-20", sq="~7", soq="~7",
  strong="largest local agency IG audience; bold manifesto copy",
  weak="English-heavy for Albanian SMEs; no prices; repeated highlight labels",
  steal="'Happy client' highlight once real clients exist", src="https://www.inivosdc.co/")
a(1, "NeAgency", KS, "Prishtina", "https://www.neagency.net",
  svc="short video, TikTok marketing, 100+ influencers, paid social, SEO & GEO, PR", niche="brands in KS/AL/MK + diaspora",
  price="monthly packages, offer within 24 h (no amounts)", team="~10", sq="~6",
  strong="only local agency selling GEO (AI search optimisation); influencer network",
  weak="in-person meeting first; no prices", steal="name 'AI search' inside the SEO offer", src="https://www.neagency.net/")
a(1, "Misfit Brand Consultancy", KS, "Prishtina", "https://misfit.wtf", ig="@thisismisfit (3,268, 66 posts)",
  svc="identity, photography, web, packaging, social, TV ads", niche="F&B, education, personal brands", team="~5",
  clients="Universum schools, Mono bistro, Aronica jam, Chazz Palminteri rebrand", sq="~7", soq="~6",
  strong="portfolio-as-feed carousel case studies", weak="posts rarely; English only; no prices",
  steal="case-study carousel structure", src="https://www.instagram.com/thisismisfit/")
a(1, "TROKIT", KS, "Prishtina", "https://trokit.com", ig="@trokit (1,584)", svc="brand identity, websites, digital products",
  niche="EU/US clients", team="~5", sq="~7", soq="~5",
  strong="industry work pages; 'Start with a better brief' questionnaire tool", weak="not aimed at local SMEs",
  steal="brief tool -> Krijo written questionnaire", src="https://trokit.com/")
a(1, "Eris Agency", KS, "Prizren / Prishtina", "https://eris.agency", ig="eris.agency (login wall)", rating="Clutch: unreviewed",
  svc="branding, logo, packaging, social, video, web, e-commerce marketing", price="Clutch min $5,000+, $50-99/hr",
  team="~10-20", clients="Eurofood, NewPharma, Ewolution, Arkos Group; a 'Krijo Label' site", sq="~7",
  strong="named portfolio", weak="common black/neon template look; high floor", steal="named-client case pages",
  src="https://eris.agency/en/services/web-design; https://clutch.co/xk/agencies/design/pristina")
a(1, "Rectify", KS, "Prishtina", "https://rectifyagency.com", svc="websites, platforms, automation, e-commerce",
  team="~3-5", clients="AFAM accounting (bilingual case)", sq="~6", soq="~2",
  strong="plain honest service copy, real case study", weak="little social proof", steal="honest tone",
  src="https://rectifyagency.com/en/services/web-design-development/")
a(1, "Sindikata / SAP LLC", KS, "Prishtina", "https://www.sindikata.org", ig="@sapkosova (262)",
  svc="websites, e-commerce, apps, ERP, AI assistants/RAG/MCP, model training", niche="enterprise/media (KOHA app)",
  team="~10-20", sq="~6", soq="~3", strong="most explicit AI offer of any local studio; since 2013",
  weak="custom AI only, no SME packages", steal="contact form that opens an email draft ('you review and send')",
  src="https://www.sindikata.org/")
a(1, "EagleWeb Design", KS, "Ferizaj", "https://eagleweb-design.com",
  svc="web, e-commerce, apps, social, graphic, SEO & Google Maps", niche="restaurants, construction", team="~3", sq="~4",
  strong="support in SQ/DE/EN", weak="generic copy; footer (c) 2025", steal="-", src="https://eagleweb-design.com/")
a(1, "Fros Group", KS, "Prishtina", "https://www.frosgroup.com",
  svc="web, e-commerce with Kosovo bank card payments, hosting/VPS", team="~5", sq="~3",
  strong="since 2006; local card-payment integration", weak="dated stock-photo look, H1 typo",
  steal="list local payment integrations clearly", src="https://www.frosgroup.com/")
a(1, "Kaiyro", KS, "Prishtina", "https://kaiyro.com", rating="Clutch 5.0 (2 reviews)",
  svc="Meta/Google/LinkedIn ads, SEO, branding, social, UI/UX, websites", price="Clutch < $25/hr", team="~5", sq="~6",
  strong="client logo strip; Clutch reviews", weak="generic 'results' copy; English only",
  steal="get 2-3 Clutch reviews early", src="https://clutch.co/xk/agencies/design/pristina")
a(1, "Digital Etna", KS, "Prishtina", "https://www.digitaletna.com",
  rating="self-reported '500+ reviews'; Clutch: not reviewed", svc="social, SEO, PPC, email, web, print",
  niche="diaspora media", price="Clutch min $1,000+", clients="Albinfo, Wiener Royal Orchester", sq="~5",
  strong="diaspora clients", weak="claims don't match Clutch", steal="diaspora media partnerships",
  src="https://www.digitaletna.com")
a(1, "Think B", KS, "Prishtina", "https://thinkbagency.com", ig="@thinkbagency (1,966, 302 posts)",
  svc="PR, digital marketing", niche="FMCG/retail", clients="SMEG, Albi Market, Radenska, Gala (as highlights)",
  soq="~6", strong="highlights named after clients = logo wall", weak="not a website seller",
  steal="client-named highlights (later)", src="https://www.instagram.com/thinkbagency/")
a(1, "Trekuartista", KS, "Prishtina", "https://trekuartista.com", ig="@trekuartista (2,587, 234 posts)",
  svc="advertising, branding, social, TV ads, web", team="~10", soq="~5", strong="Staff highlight shows the team",
  weak="hyperbolic bio", steal="highlight set: Clients, Branding, Web", src="https://www.instagram.com/trekuartista/")
a(1, "Web Agency Kosovo", KS, "Prishtina", "webagencykosova.com (domain for sale)", ig="@webagencykosova (301)",
  fb="facebook.com/p/Web-Agency-Kosovo-61557870670994", svc="websites, social, video, SEO, branding, e-commerce",
  team="~2", sq="~1", soq="~3", strong="service-per-highlight layout",
  weak="website lapsed (domain on sale at $995); typos", steal="-", src="https://www.instagram.com/webagencykosova/")
a(1, "SIMS Marketing Agency", KS, "Prishtina", "https://sims-ks.com", ig="@sims_marketing_agency (301)",
  svc="branding & identity, web", team="~3", soq="~3", strong="Albanian-first", weak="cliché 'not just websites'",
  steal="-", src="https://www.instagram.com/sims_marketing_agency/")
a(1, "Karrota", KS, "Prishtina / Tirana", "https://karrota.wtf",
  svc="advertising, digital, own AI products (Toong assistant on Messenger/IG/WhatsApp/Telegram/web; Hopinion.ai)",
  niche="brands; AI SaaS", team="~20+", clients="22 years in business (own claim); Shqiptarisht.com dictionary", sq="~8",
  strong="colloquial Gheg voice; own Albanian AI assistant product", weak="no SME prices on site",
  steal="Albanian-language personality; product thinking", src="https://karrota.wtf", date="2026-11-18")
a(1, "Koperativa", KS, "Prishtina", "https://koperativa.com/en", rating="described 'award-winning' (Clutch)",
  svc="advertising, branding, campaigns", team="~15", sq="~7", strong="own work as hero image; clean editorial type",
  weak="no prices, no AI", steal="real work in the hero once Krijo has it", src="https://koperativa.com/en", date="2026-11-18")
a(1, "Trembelat", KS, "Prishtina", "https://trembelat.com", svc="editorial design, typography, archives", niche="culture",
  clients="'Prishtina në histori' archive; Albanian typography book", sq="~8", strong="rooted in Albanian type history",
  weak="not commercial SME work", steal="local identity with substance, not clichés", src="https://trembelat.com",
  date="2026-11-18")
a(1, "DETAY Studio", KS, "Prishtina / Switzerland", "https://detay.tech/detay-studio/", svc="web, AI & automation, chatbots",
  sq="~5", strong="AI offer", weak="stock 3D glass motif; English only", steal="-", date="2026-11-18")
a(1, "Vorbulla", KS, "Gjakova", "https://vorbulla.com", svc="web, AI automation & agents", sq="~6",
  strong="SQ/EN/DE; AI agents offer outside Prishtina", weak="no prices", steal="-", date="2026-11-18")
a(1, "TENTON", KS, "Prishtina / Prizren", "https://tenton.co", svc="custom software, AI", niche="enterprise/export",
  team="~50+", sq="~7", strong="ISO 27001/9001 badges", weak="not SME-facing",
  steal="security credibility section (only when true)", date="2026-11-18")
a(1, "HOX Media", KS, "Prishtina", "https://hoxmedia.net", svc="web, marketing", sq="~3", strong="-",
  weak="template cliché: stock office photo, '97+ loving customers'", steal="anti-reference", date="2026-11-18")
a(1, "Talenko Agency", KS, "Prishtina", "https://talenkoagency.com", svc="outsourced design/dev for DACH",
  niche="German-speaking clients", sq="~6", strong="German-first export model", weak="not local",
  steal="diaspora/DACH page later", date="2026-11-18")
a(1, "New Born Media", KS, "Prishtina / Tirana", "https://newborn.media", svc="branding, media", sq="~6",
  strong="strong type", weak="English only", date="2026-11-18")
a(1, "Kutia", KS, "Prishtina", "https://kutia.net", svc="custom software, 'AI in Production'", niche="export software",
  team="~50+", sq="~7", strong="'Ask Kutia' chatbot on own site", weak="not SME web",
  steal="own-site chatbot as proof (Krijo already has one)", date="2026-11-18")
a(1, "3pika Creative Studio (by ramaprint)", KS, "unknown (Kosovo number)", "https://3pika.com",
  ig="@3pika.creative (172, 61 posts)", svc="websites, apps, print",
  niche="trades (painters, plasterers, builders) in KS + diaspora (CH, DE, IT, FR)",
  price="'çmim fiks' offers; €4.99 Windows app", team="~3", clients="VI Trockenbau and other named client launches",
  sq="~5", soq="~5", strong="real client launch reels in Albanian; diaspora trades",
  weak="low engagement (4 likes on R18); Instagram labels it 'AI-generated profile'",
  steal="client launch walkthrough (with written yes)",
  src="https://www.instagram.com/3pika.creative/; https://3pika.com", date="2026-12-01")
a(1, "Skica Studio", KS, "unknown (Kosovo number)", "https://skica.studio", ig="@skicastudio_ (13.3K, 15 posts)",
  svc="websites, branding, campaigns, own products (Odost for builders, Udhton for travel agencies)",
  niche="architecture & real estate", team="~5-10", sq="~5", soq="~8",
  strong="real phone footage of client sites; one-trade positioning; AI hand-over to a person",
  weak="site is a navy-glow template", steal="one trade per post; real footage",
  src="https://www.instagram.com/skicastudio_/", date="2026-11-30")
a(1, "Krijoweb Studio", KS, U, U, fb="Facebook page (3.7K followers)", svc="websites", soq="~4",
  steal="name-confusion risk for Krijo -> trademark search", src="Facebook search, 29 Nov 2026", date="2026-11-29")
a(1, "Digjital24", KS, U, U, svc="AI booking receptionist",
  price="€29/month; client brings own OpenAI key and pays Meta", strong="lowest local AI price",
  weak="client handles keys and fees", steal="explain who pays WhatsApp/AI usage",
  src="research_notes/Krijo site and dashboard review/ai_agent_market.md")

# ---------------- Tier 2: Albania ----------------
AL = "Albania"
a(2, "Illyrian Pixel", AL, "Tirana / Germany", "https://illyrianpixel.com", ig="@illyrian.pixel (12 posts)",
  rating="'5.0 on Google' (own claim)", svc="websites, e-shops, apps, SEO + Ads, social, branding, care",
  niche="SMEs + diaspora (8 countries incl. Kosovo)",
  price="website Basic €349 / Business €599 / Premium €899; larger from €1,200; shop from €699; SEO+Ads from €189/mo; care +€49/mo; 50/50 up to €1,000, 40/30/30 above",
  team="~5", clients="Palushi Brothers, ESM Group, Roofon NYC", sq="~7", soq="~5",
  strong="live name demo; price calculator without email; both payment halves shown",
  weak="black/gold; email-for-discount pop-up; 'most chosen' unproven",
  steal="show both 50/50 halves under each price; goal-first price page",
  src="https://illyrianpixel.com/cmimet", date="2026-11-29")
a(2, "Blank Agency", AL, "Tirana", "https://blank.al", ig="@blankalbania", fb="blankalbania",
  svc="social ads, identity, web, email, video, motion, packaging; design subscription; AI 'Studio'",
  price="'Çmimet' page and monthly packages, amounts not visible", team="~15", sq="~6",
  strong="tiered design plans + subscription", weak="purple gradient, Freepik assets",
  steal="design subscription idea for retainers")
a(2, "Smart Web", AL, "Tirana", "https://smartweb.al", ig="smartweb.al", li="smartweb-al",
  svc="web, UX/UI, e-commerce, apps, SEO, hosting, logo", price="FAQ: 'a few hundred dollars' to 'thousands'", sq="~5",
  weak="no WhatsApp")
a(2, "Marketing One", AL, "Kashar, Tirana", "https://marketingone.al", svc="360° marketing, branding, web, events, outdoor",
  price="publishes a market price guide instead of own packages", sq="~5", strong="public price guide = SEO content",
  steal="'Sa kushton…' guide (Krijo already has one)")
a(2, "ABLIMITS STUDIO", AL, "Tirana", "Clutch listing", rating="Clutch 5.0 (2)", svc="custom websites, logo",
  price="$1,000+ min, $25-49/hr", team="10-49", src="https://clutch.co (Albania listings)")
a(2, "TOK Digital Agency", AL, "Tirana", "https://tok.al", svc="branding, websites, e-commerce",
  price="Clutch $1,000+, $25-49/hr", clients="Tirana airport 'TIA' mark", sq="~6",
  strong="explains client logos on home page", steal="explain the thinking behind each logo")
a(2, "Vatra", AL, "Tirana", "https://vatra.al", svc="full-service branding and digital marketing since 2003",
  price="Clutch $1,000+, $50-99/hr", team="~30", src="https://www.sortlist.co.uk/agency/vatra-agency")
a(2, "Alien Studio", AL, "Tirana", "Clutch listing", svc="social content, branding", price="Clutch $5,000+, $25-49/hr",
  src="https://clutch.co (Albania listings)")
a(2, "Vexo Albania", AL, U, "IG only", ig="@vexo.al", svc="website packages",
  price="'Paketa më e kërkuar: Business, nga 600€' (IG, 8 May 2026)", strong="price on social", weak="FOMO copy",
  steal="price in posts", src="https://www.instagram.com/vexo.al/")
a(2, "BoldCrest", AL, "Tirana", "https://www.boldcrest.com", svc="branding, case studies", niche="Italian/French clients",
  sq="~7", strong="solid branding portfolio", weak="no Albanian", src="https://clutch.co/profile/boldcrest",
  date="2026-11-18")
a(2, "Gheg Digital", AL, "Tirana", "https://ghegdigital.com", svc="digital; cross-sells Plug eSim", sq="~4",
  weak="orange glow cliché", date="2026-11-18")
a(2, "Sfida.PRO", AL, "Tirana", "https://sfida.pro", svc="WordPress sites since 2000, managed WordPress",
  price="sites from €1,500; managed WordPress from €33/mo", sq="~5", strong="published care price",
  weak="gradient words, counters", steal="care price anchors", date="2026-11-18")
a(2, "AsistentiAI", AL, "Durrës", "https://asistentiai.com/en/albanian-chatbot",
  svc="self-serve Albanian AI chatbot (web, IG, Messenger, WhatsApp)", niche="SMEs in AL + KS",
  price="Starter $120/mo (1,000 replies); Professional $220/mo (3,000, +WhatsApp); Business $550/mo (10,000); 50 free replies",
  sq="~7", strong="Albanian as people write it (no ë/ç); budget note for Meta fees", weak="SaaS, no done-for-you setup",
  steal="say who pays WhatsApp fees; reply allowances")
a(2, "Agjenti AI", AL, U, "https://agjenti-ai.com", svc="done-for-you Albanian AI agents",
  price="€249 or €499/month, no setup fee", strong="done-for-you",
  src="research_notes/Krijo site and dashboard review/ai_agent_market.md")

# ---------------- Tier 2: North Macedonia ----------------
MK = "North Macedonia"
a(2, "Unikan", MK, "Tetovo / Rickenbach CH", "https://unikan.ch", svc="web, software, apps, e-commerce, logo",
  niche="CH/DE diaspora (inferred)",
  price="Clutch packages: Small $1,000, Medium $2,000, Large $5,000; maintenance $70-110/mo; < $25/hr",
  team="10-49", clients="€10,000 hackathon prize (Feb 2025)", sq="~6", strong="only trilingual EN/SQ/MK site",
  weak="device mockups on plinth", steal="SQ/MK language option later")
a(2, "oLive Brandlab", MK, "Tetovo", "https://www.olivebl.com", svc="branding, graphic",
  price="Clutch $5,000+ min, $25-49/hr", team="2-9", clients="EACOM identity (WorldBrandDesign)", sq="~3",
  strong="published identity case", weak="dated site", date="2026-11-18")
a(2, "atlanticWest", MK, "Tetovo", "https://atlanticwest.co", svc="UX/UI, web",
  price="'Fixed pricing. You know the cost before we start'; per-page configurator; Clutch $1,000+", team="2-9",
  sq="~6", strong="fixed-price configurator", weak="English only", steal="per-page configurator", date="2026-11-18")
a(2, "Strani.mk", MK, "Skopje", "https://strani.mk", svc="websites", price="not published; 1-2 week delivery", sq="~7",
  strong="shows '0.8s / Lighthouse 100' widget in hero", weak="MK/EN/SL only",
  steal="show the measured speed of Krijo's own site", date="2026-11-18")
a(2, "Inventive", MK, "Skopje", "https://inventive.mk", svc="marketing packages (reels/posts per month)",
  price="3 tiers with deliverables, price on request", sq="~5", strong="deliverables per tier", weak="Macedonian only",
  steal="deliverable counts per social tier", date="2026-11-18")
a(2, "Tehnika", MK, "Skopje", "https://tehnika.mk", svc="web, AI assistants and lead-routing automations", sq="~6",
  strong="AI lead routing", date="2026-11-18")
a(2, "Alphamark", MK, "Skopje", "https://alphamark.design", rating="'4.9 Clutch' badge", svc="B2B branding", sq="~7",
  strong="distinct pixel wordmark", date="2026-11-18")
a(2, "Fabricca", MK, "Skopje / Munich / Vienna", "https://fabricca.cc", svc="design, development", sq="~6",
  weak="'award-winning' unspecified", date="2026-11-18")
a(2, "Digital Present", MK, "Skopje", "https://digitalpresent.io", svc="design & development", sq="~7",
  weak="unspecified award claim", date="2026-11-18")

# ---------------- Tier 2: Croatia ----------------
HR = "Croatia"
a(2, "Studio Size", HR, "Zagreb", "https://studio-size.com", svc="branding, packaging, type, web", team="~12",
  clients="EDA 2025 Silver (Motion); Awwwards SOTD; EDA top-20 studios", sq="~9", strong="world-class craft",
  weak="not SME pricing", steal="craft bar for logo work",
  src="https://www.media-marketing.com/en/news/from-zagreb-to-the-top-of-europe-studio-size-is-writing-a-new-chapter-in-croatian-design",
  date="2026-11-18")
a(2, "Studio Tumpić/Prenc", HR, "Rovinj", "https://www.tumpic-prenc.com", svc="branding, packaging",
  clients="EDA 2025 Silver (Famìa packaging)", sq="~8", strong="award-winning packaging",
  src="https://www.media-marketing.com/en/news/two-new-international-awards-for-studio-tumpic-prenc/", date="2026-11-18")
a(2, "Bruketa&", HR, "Zagreb", "https://bruketa.com", svc="branding, advertising", team="~50+", sq="~8",
  strong="regional brand leader", date="2026-11-18")
a(2, "Bornfight", HR, "Osijek", "https://www.bornfight.com", svc="venture studio: build/scale digital products",
  team="~100", sq="~8", strong="repositioned from agency to venture studio", steal="productising know-how",
  date="2026-11-18")
a(2, "Degordian", HR, "Zagreb", "https://degordian.com", svc="digital strategy, content, UX/UI, ads, social, web",
  price="Clutch $10,000+ min, $50-99/hr", team="50-249", clients="beer brand social/community",
  strong="since 2009 (as iSTUDIO)", src="https://clutch.co/profile/degordian-1", date="2026-12-01")
a(2, "webdizajn.biz", HR, "Zagreb", "webdizajn.biz", svc="website packages + SEO", niche="SMEs",
  price="Paket 10 €265; Paket 10+SEO €398; Paket 20 €464; 20+SEO €663 (1st year hosting + domain); Paket 30 €995 (listed Aug 2025, 25% VAT excl.)",
  src="https://www.whtop.com/plans/webdizajn.biz/132815", date="2026-12-01")
a(2, "Studio Sonda", HR, "Istria", "https://www.sonda.hr", svc="branding, design", weak="site blocked automated access",
  date="2026-11-18")

# ---------------- Tier 3: rest of Balkans / CEE ----------------
a(3, "Le:mma Studio", "Serbia / USA", "Belgrade / New York", "https://lemma.studio", svc="strategy-led digital presence",
  clients="Awwwards Studio of the Year nominee 2023", sq="~9",
  src="https://tympanus.net/codrops/2026/05/11/lemma-studio-building-the-feeling-behind-the-screen/", date="2026-11-18")
a(3, "April Studio", "Serbia", "Belgrade", "https://aprilstudio.rs", svc="strategy, design, development",
  clients="Awwwards honourable mention 2025; Cyrillic identities", sq="~8", strong="restraint",
  src="https://www.awwwards.com/AprilStudio/", date="2026-11-18")
a(3, "Schrifteria Foundry", "Serbia", "Belgrade", U, svc="type design", clients="EDA 2025 Bronze; ADC Merit 2025",
  src="https://www.oneclub.org/awards/adcawards/-award/57126/sft-schrifted-serif/", date="2026-11-18")
a(3, "Bild Studio", "Montenegro", "Podgorica", "https://www.bild-studio.com", svc="product development", sq="~7",
  strong="'AI-speed delivery' pitch", date="2026-11-18")
a(3, "Futura DDB", "Slovenia", "Ljubljana", "https://www.futuraddb.com/en", svc="advertising, branding",
  clients="14 Red Dot awards incl. Best of the Best", sq="~8",
  src="https://www.media-marketing.com/en/news/first-best-of-the-best-red-dot-brand-award-in-communication-design-in-slovenia-for-zare-kerin-and-futura-ddb/",
  date="2026-11-18")
a(3, "Monoform", "Slovenia", U, U, svc="design, print", clients="EDA 2025 Silver (product catalogue)",
  src="Media Marketing EDA 2025 report (9 Jun 2025)", date="2026-11-18")
a(3, "Via Media", "Bosnia and Herzegovina", "Sarajevo", "https://viamedia.ba (coming soon)", svc="advertising, PR",
  clients="first Bosnian Eurobest awards 2025", sq="~1",
  src="https://www.media-marketing.com/en/news/a-historic-first-for-bosnia-herzegovina-via-media-shines-at-eurobest-2025/",
  date="2026-11-18")

# ---------------- Tier 4: international benchmarks ----------------
a(4, "Designjoy", "USA", U, "https://www.designjoy.co", svc="design subscription", price="$4,995/mo; pause/cancel any time",
  team="1 (solo)", sq="~8", strong="3-step Subscribe-Request-Receive; solo founder scale", weak="US price level",
  steal="simple 3-step process graphic")
a(4, "ManyPixels", "International", U, "https://www.manypixels.co", svc="design subscription", price="$699-$2,599/mo",
  sq="~7", strong="capacity in hours/day; IP transfer stated", steal="state ownership transfer plainly",
  src="https://www.manypixels.co/pricing")
a(4, "Flowout", "International", U, "https://www.flowout.com", svc="Webflow builds and retainers",
  price="Migrate $10,000; Build $15,000; Grow $5,000/mo", sq="~8",
  strong="'know where your investment starts before the first call'", steal="'every package includes' block",
  src="https://www.flowout.com/pricing")
a(4, "Shrink Studio", "UK", "London", U, svc="fixed-scope Webflow sites",
  price="£15,000 + VAT, up to 8 pages, 6 weeks", strong="week-by-week process",
  steal="week-by-week process on service pages",
  src="research_notes/Krijo Studio brand and social research/albania_macedonia_and_comparables.md")
a(4, "LaunchWeb", "Germany", "Ludwigshafen", U, svc="fixed-price sites, solo", price="from €199, live in 7-14 days",
  team="1", strong="anti-agency, add-ons listed", steal="add-on list format",
  src="https://sellwerk.de/firmenprofil/launchweb-webdesign")
a(4, "StudioMeyer", "Germany", U, "https://studiomeyer.io", svc="fixed-price web design",
  price="€2,500 fixed or 12 monthly instalments; custom from €6,500", strong="instalment option",
  steal="(Krijo stays 50/50)", src="https://studiomeyer.io/de/webdesign/preise.md")
a(4, "Nebs Creative", "USA", U, U, svc="small-business websites", price="4-7 pages in 10-15 days, 3 revisions",
  steal="revision count stated", src="https://www.g2.com/products/nebs-creative/pricing")
a(4, "Redefine Web", "USA", U, "https://redefineweb.com", svc="small-business websites", price="$2,500 / $4,500 / $7,500",
  strong="blog on pay-monthly website risks", steal="ownership-on-cancel FAQ",
  src="https://redefineweb.com/blog/smart-website-design-pricing-packages-small-businesses/")
a(4, "Involve Digital", "USA", U, "https://www.involvedigital.com/websites", svc="websites with financing",
  price="10 pages for $990")
a(4, "Re-Structure AI", "USA", "San Francisco (Delaware inc.)", "https://re-structure.ai", ig="@restructureai (46.1K)",
  svc="AI agents, on-site AI server", niche="SMBs, dealerships", sq="~8", soq="~7",
  strong="'your approval' inside the agent diagram; Available now / Next / Planned",
  weak="live-changing numbers; book a call", steal="approval-first AI diagram", date="2026-11-29")
a(4, "Growth Solutions", "USA", U, "https://growthsolutions.io", svc="coaching for AI agency founders (not a client agency)",
  price="USD 5K/month income promise", sq="~6", weak="income claims; scarcity", steal="repeat one next step at the end",
  date="2026-11-29")
a(4, "Mjegulla", "Malta (operator)", U, "https://mjegulla.com", svc="DIY AI site builder with Albanian panel",
  niche="Albanian SMEs", price="from €7.99/month", strong="attacks '€500 websites' in its blog",
  weak="DIY quality ceiling", steal="answer 'why not an €8 builder?' honestly",
  src="https://mjegulla.com/blog/mos-paguaj-500-euro-per-website")
a(4, "Solarity Studio", "International", U, U, ig="@solarity.studio (31.5K)", svc="websites + templates for designers",
  strong="one edit reused for many topics; client documents", steal="pinned 'we build websites' reel",
  src="https://www.instagram.com/solarity.studio/", date="2026-11-30")
a(4, "Byneits", "International", U, U, ig="@byneits", svc="conversion websites for trades",
  strong="offer page + PDF; Do/Don't reels", steal="offer as private page + PDF",
  src="https://www.instagram.com/byneits/", date="2026-11-29")
a(4, "Softriver", "UK", U, U, ig="@softriver.co (65.4K)", svc="branding studio", strong="brand-guide flip-throughs",
  weak="bait hooks; posts many times a day", steal="deliverable flip-through",
  src="https://www.instagram.com/softriver.co/", date="2026-11-30")

if __name__ == "__main__":
    w = csv.writer(sys.stdout, quoting=csv.QUOTE_ALL, lineterminator="\n")
    w.writerow(COLS)
    for i, r in enumerate(R, 1):
        w.writerow([f"A{i:03d}"] + r)
    print(Counter((r[0], r[1] if r[0] == 2 else "") for r in R), file=sys.stderr)
