# Generates the ATS CV PDF — single column, no colour, real selectable text.
# See build_designed_cv.py for why these scripts live here now.
#
# Run: npm run cv:pdf   (needs Python and reportlab: pip install reportlab)

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer


REPO = Path(__file__).resolve().parents[2]
OUT = REPO / "Kareem_Swidan_ATS_CV.pdf"
BLUE = colors.HexColor("#0758A5")
DARK = colors.HexColor("#222222")
MUTED = colors.HexColor("#555555")


base = getSampleStyleSheet()
styles = {
    "name": ParagraphStyle("Name", parent=base["Heading1"], fontName="Helvetica-Bold", fontSize=20, leading=23, alignment=TA_CENTER, textColor=DARK, spaceAfter=3),
    "role": ParagraphStyle("Role", parent=base["Normal"], fontName="Helvetica-Bold", fontSize=11, leading=14, alignment=TA_CENTER, textColor=BLUE, spaceAfter=4),
    "contact": ParagraphStyle("Contact", parent=base["Normal"], fontName="Helvetica", fontSize=8.2, leading=11.3, alignment=TA_CENTER, textColor=MUTED, spaceAfter=9),
    "section": ParagraphStyle("Section", parent=base["Heading2"], fontName="Helvetica-Bold", fontSize=10.8, leading=13, textColor=BLUE, spaceBefore=6, spaceAfter=4, borderWidth=0, borderPadding=0),
    "entry": ParagraphStyle("Entry", parent=base["Normal"], fontName="Helvetica-Bold", fontSize=9.5, leading=12, textColor=DARK, spaceBefore=4, spaceAfter=1),
    "meta": ParagraphStyle("Meta", parent=base["Normal"], fontName="Helvetica-Oblique", fontSize=8.2, leading=10.5, textColor=MUTED, spaceAfter=2),
    "body": ParagraphStyle("Body", parent=base["Normal"], fontName="Helvetica", fontSize=8.5, leading=11.2, textColor=DARK, spaceAfter=3),
    "bullet": ParagraphStyle("Bullet", parent=base["Normal"], fontName="Helvetica", fontSize=8.4, leading=10.9, textColor=DARK, leftIndent=12, firstLineIndent=-7, spaceAfter=1.3),
}


def section(story, title):
    story.append(Paragraph(title.upper(), styles["section"]))
    story.append(Spacer(1, 1.2 * mm))


def entry(story, title, meta, bullets):
    block = [Paragraph(title, styles["entry"])]
    if meta:
        block.append(Paragraph(meta, styles["meta"]))
    for item in bullets:
        block.append(Paragraph(f"<bullet>&bull;</bullet>{item}", styles["bullet"]))
    story.append(KeepTogether(block))


def page_number(canvas, document):
    canvas.saveState()
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawRightString(A4[0] - 16 * mm, 10 * mm, f"Kareem Swidan | Page {document.page}")
    canvas.restoreState()


OUT.parent.mkdir(parents=True, exist_ok=True)
document = SimpleDocTemplate(
    str(OUT),
    pagesize=A4,
    rightMargin=16 * mm,
    leftMargin=16 * mm,
    topMargin=13 * mm,
    bottomMargin=15 * mm,
    title="Kareem Swidan - ATS Full-Stack Developer CV",
    author="Kareem Swidan",
    subject="ATS-friendly Full-Stack Web Developer CV",
)

story = [
    Paragraph("KAREEM SWIDAN", styles["name"]),
    Paragraph("FULL-STACK WEB DEVELOPER", styles["role"]),
    Paragraph(
        "Gaza, Palestine | +972 59 893 4925 | "
        "<link href='mailto:kareemswidan11@gmail.com' color='#0758A5'>kareemswidan11@gmail.com</link><br/>"
        "<link href='https://kareemswidan.github.io/' color='#0758A5'>Portfolio: kareemswidan.github.io</link> | "
        "<link href='https://github.com/kareemswidan' color='#0758A5'>GitHub: github.com/kareemswidan</link> | "
        "<link href='https://www.linkedin.com/in/kareem-swidan/' color='#0758A5'>LinkedIn: kareem-swidan</link>",
        styles["contact"],
    ),
]

section(story, "Professional Summary")
story.append(Paragraph(
    "Full-Stack Web Developer and Applied Information Technology graduate building bilingual Arabic/English products from responsive interface to secure API, relational database, automated testing, CI/CD, and cloud deployment. Portfolio includes six public products supported by 33 automated checks. Available immediately for remote and international Full-Stack Developer opportunities.",
    styles["body"],
))

section(story, "Technical Skills")
for line in (
    "<b>Front End:</b> HTML5, CSS3, JavaScript, TypeScript, React, Next.js, Tailwind CSS, responsive design, accessibility, RTL/LTR interfaces",
    "<b>Back End:</b> Node.js, Express.js, PHP, Laravel, REST APIs, authentication, authorization, role-based access control",
    "<b>Data and Cloud:</b> MySQL, PostgreSQL, Prisma ORM, Drizzle ORM, Cloudflare Workers, D1, R2, Supabase, Firebase",
    "<b>Engineering:</b> Git, GitHub, GitHub Actions, CI/CD, automated testing, Postman, Linux, technical documentation",
):
    story.append(Paragraph(line, styles["body"]))

section(story, "Professional Experience")
entry(story, "Web Development Intern - 180 Training Hours", "Electricity Company, Khan Younis | Aug 2023 - Sep 2023", (
    "Contributed to a database-backed internal electricity-company web system as part of a development team.",
    "Implemented responsive interface components and organized application data for reliable operational use.",
    "Participated in functional testing, issue resolution, and team task coordination throughout the 180-hour placement.",
))

section(story, "Education")
entry(story, "Bachelor's Degree in Applied Information Technology", "Al-Aqsa University - College of Computer & Information Technology | 2025", (
    "Final grade: 81.7%.",
    "Graduation project: SmartStay AI Palestine, an individual full-stack accommodation marketplace.",
))

section(story, "Selected Projects")
entry(story, "SmartStay AI Palestine | Full-Stack Graduation Project", "Next.js, React, TypeScript, Cloudflare Workers, D1, Drizzle ORM, R2", (
    "Built a bilingual accommodation marketplace with three role portals for guests, property owners, and administrators.",
    "Designed nine relational database tables, secure sessions, role-aware APIs, image uploads, AI-assisted planning, and database-level booking-conflict protection.",
    "Verified critical flows with 5/5 automated checks and deployed the production application on Cloudflare Workers.",
    "Live: smartstay-palestine.kareemswidan11.workers.dev | Source: github.com/kareemswidan/smartstay-ai-palestine",
))
entry(story, "Velora Mobility Marketplace", "Next.js 14, React, TypeScript, MySQL/MariaDB, Prisma ORM, Tailwind CSS", (
    "Built customer, business-owner, and administrator portals for vehicle-service discovery, reservations, reviews, favorites, geolocation, and inventory-aware checkout.",
    "Delivered bilingual navigation and a verified production build with 6/6 automated checks.",
    "Live: kareem-product-suite.kareemswidan11.workers.dev/velora | Source: github.com/kareemswidan/velora-mobility-marketplace",
))

entry(story, "LexiGuard AI", "Laravel, PHP, MySQL, Document AI, Sanctum, REST APIs", (
    "Developed authenticated PDF, Word, and TXT upload workflows with text extraction, risk analysis, reports, bilingual document-grounded questions, ownership controls, and administrator review.",
    "Validated the application through 15/15 passing Laravel feature tests.",
    "Live: kareem-product-suite.kareemswidan11.workers.dev/lexiguard | Source: github.com/kareemswidan/lexiguard-ai-laravel",
))
entry(story, "Nexora Digital Marketplace", "Laravel, PHP, MySQL, Blade, Eloquent ORM, Local AI", (
    "Implemented a bilingual storefront, product pages, shopping cart, checkout, order tracking, light/dark themes, RTL, and a privacy-first local AI matcher.",
    "Verified the commerce flow with 4/4 passing Laravel tests.",
    "Live: kareem-product-suite.kareemswidan11.workers.dev/nexora | Source: github.com/kareemswidan/nexora-laravel",
))
entry(story, "DOZO Intelligence", "JavaScript, Cloudflare D1, Web Crypto, Responsive UI, AI Briefs", (
    "Created an Arabic-first product studio with secure signup and login, persisted project requests, and an authenticated AI Product Strategist workspace.",
    "Verified account sessions, authorization, and cloud database persistence.",
    "Live: kareem-product-suite.kareemswidan11.workers.dev/original/dozo/html/index.html | Source: github.com/kareemswidan/dozoo",
))
entry(story, "Kareem Swidan Electrical Solutions", "HTML5, CSS3, JavaScript, Responsive Design, SEO", (
    "Delivered a responsive public product catalogue with search, filters, dynamic product pages, accessible navigation, phone and WhatsApp contact paths, and 3/3 passing site checks.",
    "Live: kareem-product-suite.kareemswidan11.workers.dev/demos/electrical/index.html | Source: github.com/kareemswidan/kareem-swidan-electrical",
))

section(story, "Certifications")
entry(
    story,
    "IBM RAG and Agentic AI Professional Certificate",
    "IBM via Coursera | August 2026 | Verify: credly.com/badges/1f0d6696-b967-4f76-87a7-1071183ed76e",
    ("Retrieval-augmented generation and agentic AI systems.",),
)
entry(
    story,
    "IBM AI Developer Professional Certificate",
    "IBM via Coursera | August 2026 | Verify: credly.com/badges/b39026de-ade7-4b01-87b7-6b785c13248f",
    ("Building and deploying AI-assisted applications.",),
)

section(story, "Training")
entry(story, "Web Development Course", "Jan 2023 - Jul 2023", ("Completed practical training in responsive interfaces and web application development.",))
entry(story, "Entrepreneurship and Freelancing Course", "Oct 2022 - Nov 2022", ("Trained in client communication, project scoping, and freelance delivery.",))

section(story, "Languages and Additional Information")
story.append(Paragraph(
    "<b>Arabic:</b> Native | <b>English:</b> Upper-intermediate (B2, self-assessed - no formal certificate)<br/>"
    "<b>Availability:</b> Immediately | <b>Work preference:</b> Remote or international | <b>Driving licence:</b> Valid",
    styles["body"],
))

document.build(story, onFirstPage=page_number, onLaterPages=page_number)
print(OUT)
