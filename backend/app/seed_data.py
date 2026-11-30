"""Default project templates (the Templates screen). Prices match the public Pricing page."""

WEB_PHASES = [
    {"en": "Discovery", "sq": "Brief", "tasks": ["Send onboarding questionnaire", "Collect logo, photos and texts", "Agree on pages and sitemap", "Check competitors and Google searches", "Domain and hosting access"]},
    {"en": "Design", "sq": "Dizajni", "tasks": ["Homepage design", "Inner page designs", "Mobile layouts", "Client review round 1", "Client review round 2"]},
    {"en": "Build", "sq": "Ndërtimi", "tasks": ["Set up project and hosting", "Build pages", "Contact form, WhatsApp and map", "Speed and accessibility pass", "Connect analytics"]},
    {"en": "Content and SEO", "sq": "Përmbajtja dhe SEO", "tasks": ["Final texts in place", "Page titles and descriptions", "Google Business profile", "Sitemap and Search Console"]},
    {"en": "Launch", "sq": "Lansimi", "tasks": ["Final check with client", "Go live", "Send video guide for the panel"]},
]

TEMPLATES = [
    {"name": "Website · Start", "category": "Website", "price_eur": 290, "monthly_eur": 0, "days": 7, "phases": WEB_PHASES},
    {"name": "Website · Biznes", "category": "Website", "price_eur": 490, "monthly_eur": 100, "days": 14, "phases": [
        WEB_PHASES[0],
        {**WEB_PHASES[1], "tasks": WEB_PHASES[1]["tasks"] + ["Second language layouts"]},
        {**WEB_PHASES[2], "tasks": WEB_PHASES[2]["tasks"] + ["Editing panel for texts and photos", "Advanced form with notifications"]},
        WEB_PHASES[3],
        WEB_PHASES[4],
    ]},
    {"name": "Online store", "category": "Website", "price_eur": 790, "monthly_eur": 0, "days": 21, "phases": [
        WEB_PHASES[0],
        {**WEB_PHASES[1], "tasks": WEB_PHASES[1]["tasks"] + ["Product page and cart design"]},
        {"en": "Build", "sq": "Ndërtimi", "tasks": ["Set up store", "Upload up to 50 products", "Card and cash-on-delivery payments", "Delivery zones by city", "Order emails", "Stock settings"]},
        WEB_PHASES[3],
        {**WEB_PHASES[4], "tasks": WEB_PHASES[4]["tasks"] + ["Test order end to end"]},
    ]},
    {"name": "Redesign", "category": "Website", "price_eur": 290, "monthly_eur": 0, "days": 10, "phases": WEB_PHASES},
    {"name": "Brand identity", "category": "Brand", "price_eur": 290, "monthly_eur": 0, "days": 10, "phases": [
        {"en": "Discovery", "sq": "Brief", "tasks": ["Brand questionnaire", "Mood board", "Name and tone check"]},
        {"en": "Concepts", "sq": "Konceptet", "tasks": ["Three logo directions", "Client review", "Refine chosen direction"]},
        {"en": "System", "sq": "Sistemi", "tasks": ["Colours and fonts", "Business card and social templates", "Short brand guide"]},
        {"en": "Handover", "sq": "Dorëzimi", "tasks": ["Export all files", "Send handover notes in writing"]},
    ]},
    {"name": "Logo", "category": "Brand", "price_eur": 120, "monthly_eur": 0, "days": 5, "phases": [
        {"en": "Brief", "sq": "Brief", "tasks": ["Short questionnaire", "References"]},
        {"en": "Design", "sq": "Dizajni", "tasks": ["Two logo directions", "Client review", "Final version"]},
        {"en": "Handover", "sq": "Dorëzimi", "tasks": ["Export SVG, PNG and PDF", "Colour codes"]},
    ]},
    {"name": "Chatbot · Restaurant", "category": "AI", "price_eur": 390, "monthly_eur": 150, "days": 10, "phases": [
        {"en": "Discovery", "sq": "Brief", "tasks": ["Menu, prices and opening hours", "Common questions list", "Booking rules"]},
        {"en": "Build", "sq": "Ndërtimi", "tasks": ["Answers in Albanian, English and Macedonian", "Table booking flow", "Hand-over to staff", "Connect website and WhatsApp"]},
        {"en": "Testing", "sq": "Testimi", "tasks": ["7-day test with real messages", "Fix wrong answers", "Client approval"]},
        {"en": "Launch", "sq": "Lansimi", "tasks": ["Go live", "Monthly report set up"]},
    ]},
    {"name": "Chatbot · Booking", "category": "AI", "price_eur": 390, "monthly_eur": 150, "days": 10, "phases": [
        {"en": "Discovery", "sq": "Brief", "tasks": ["Services, prices and hours", "Common questions list", "Calendar access"]},
        {"en": "Build", "sq": "Ndërtimi", "tasks": ["Answers in 3 languages", "Booking in the calendar", "SMS or email reminders", "Hand-over to staff", "Connect channels"]},
        {"en": "Testing", "sq": "Testimi", "tasks": ["7-day test with real messages", "Fix wrong answers", "Client approval"]},
        {"en": "Launch", "sq": "Lansimi", "tasks": ["Go live", "Weekly report set up"]},
    ]},
    {"name": "Social · Monthly", "category": "Social", "price_eur": 0, "monthly_eur": 150, "days": 30, "phases": [
        {"en": "Plan", "sq": "Plani", "tasks": ["Monthly content plan", "Client approval of plan"]},
        {"en": "Create", "sq": "Krijimi", "tasks": ["Design 12 posts", "Write captions", "4 short videos", "Client approval of posts"]},
        {"en": "Publish", "sq": "Publikimi", "tasks": ["Schedule posts", "Reply to comments weekly", "Monthly report"]},
    ]},
    {"name": "SEO · Google Business", "category": "SEO", "price_eur": 80, "monthly_eur": 0, "days": 3, "phases": [
        {"en": "Audit", "sq": "Auditimi", "tasks": ["Check current listing", "Competitor check"]},
        {"en": "Set up", "sq": "Konfigurimi", "tasks": ["Categories and services", "Photos", "Opening hours and links", "First posts"]},
        {"en": "Handover", "sq": "Dorëzimi", "tasks": ["Review request link", "Short guide for the owner"]},
    ]},
]
