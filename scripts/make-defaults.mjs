// One-time: builds src/content/defaults.json (the website's built-in, editable content, page by
// page) from the content that used to live in site.json and in the page templates.
// Photos already on the site are written as "wix:<key>" (a key of site.json `images`).
// Usage: node scripts/make-defaults.mjs
import { readFileSync, writeFileSync } from "node:fs";

const site = JSON.parse(readFileSync(new URL("../src/data/site.json", import.meta.url), "utf8"));
const wix = (key) => (key ? `wix:${key}` : "");
const photo = (key) => ({ image: wix(key) });

const pkg = ({ slug, name, chip = "", tagline, includes, note = "" }) => ({ slug, name, chip, tagline, includes, note });
const twoLine = (title, text) => ({ title, text });

const steps = [
  twoLine("Send your date", "Message us on WhatsApp or fill in the enquiry form with your wedding date and functions."),
  twoLine("Choose your look", "Pick a package for each function. Book a trial makeup if you would like to see it first."),
  twoLine("Block your date", "Confirm with an advance, and we will plan the timings for every function with you."),
];

const defaults = {
  home: {
    hero: {
      eyebrow: "Bridal makeup artist in Pondicherry",
      title: "Flawless from muhurtham to reception",
      titleHighlight: "muhurtham",
      text: "Book HD and airbrush bridal makeup, hairstyling, saree draping, mehandi and rental jewellery, all under one roof with the Menan Makeovers team.",
      primaryButton: "Share your event details",
      secondaryButton: "View packages",
      teamButton: "Meet our team",
      badgeNumber: "100+",
      badgeLabel: "Brides",
      photos: [photo("02357"), photo("80cdb")],
    },
    trust: {
      items: [
        { value: "4+ years", label: "in bridal makeup" },
        { value: "HD & Airbrush", label: "long-lasting finishes" },
        { value: "Trial makeup", label: "see your look before the day" },
      ],
      studioTitle: "One studio",
    },
    packages: {
      eyebrow: "5 bridal packages · makeup, hair & draping included",
      title: "Five finishes, one standard of care",
      text: "From simple and elegant to full airbrush. Every bridal package includes makeup, hairstyling and saree draping.",
      compareLink: "Compare all packages",
    },
    services: {
      eyebrow: "8 services under one roof in Oulgaret",
      title: "Everything for the big day",
      text: "No running between vendors. Your makeup, hair, saree, jewellery, flowers, mehandi and nails are planned together, so every function looks complete.",
      items: site.services.map((s) => ({ slug: s.slug, name: s.name, text: s.text, image: wix(s.image) })),
    },
    portfolio: {
      eyebrow: "Our own work · no stock photos",
      title: "Real Brides, Real Moments",
      text: "Every look here is our work for brides from Pondicherry and across Tamil Nadu.",
      button: "See the full portfolio",
      photos: site.homeGallery.map(photo),
    },
    experience: {
      eyebrow: "What our brides mention most",
      title: "Relaxed, confident, completely stress-free",
      items: [
        twoLine("On time, every time", "Our brides say it in their reviews: the team arrives on time and keeps the morning calm."),
        twoLine("Your tone, your event", "Each look is built for your skin tone and the occasion, from a soft muhurtham look to evening reception glam."),
        twoLine("Hygiene first", "Professionalism, hygiene and certified services are the pillars of our studio."),
      ],
      photos: [photo("ec90d"), photo("56038")],
    },
    reviews: {
      title: "In our brides’ words",
      rating: site.site.googleRating,
      ratingText: "on Google from over 100 reviews",
      items: site.reviews.map((r) => ({ name: r.name, occasion: r.occasion, pull: r.pull, full: r.full })),
    },
    women: {
      titleLine1: "Women who",
      titleLine2: "lift women",
      text: "Menan Makeovers is a team of women, built by women. What began in a small room at home has grown into a studio where women learn a craft, gain confidence and build careers of their own. Every artist here believes in lifting the women around her, starting with the bride in her chair, so that every woman we style feels strong, confident and celebrated on her day.",
      signature: "The Menan Makeovers team",
      link: "Read our story",
    },
    steps: { title: "Three steps to your wedding look", items: steps },
  },

  packages: {
    hero: {
      eyebrow: "Packages & services · Pondicherry",
      title: "Bridal, groom and bridesmaid packages",
      text: "Compare what each package includes, then ask for the price on WhatsApp with your date. Every bridal package includes makeup, hairstyling and saree draping.",
      primaryButton: "Get prices on WhatsApp",
      secondaryButton: "Groom & bridesmaids",
    },
    bridal: { eyebrow: "For the bride · 5 finishes", title: "Bridal packages", priceButton: "Ask for the price", items: site.bridal.map(pkg) },
    compare: {
      title: "Compare the bridal packages",
      text: "Every package includes makeup, hairstyling and saree draping. Here is what changes as you go up.",
      rows: site.bridalCompare.map((r) => ({ label: r.label, values: r.values.map((v) => v ?? "") })),
    },
    family: { eyebrow: "For the groom, sisters, friends & family", title: "Groom & bridesmaid packages" },
    groom: {
      title: "The groom",
      kicker: "Two looks for him",
      intro: "Camera-ready grooming that looks natural beside the bride, from a light matte finish to a full HD base.",
      button: "Ask for groom prices",
      items: site.groom.map(({ slug, name, tagline, includes }) => ({ slug, name, tagline, includes })),
    },
    bridesmaids: {
      title: "The bridal crew",
      kicker: "Sisters · friends · family",
      intro: "Subtle non-HD looks or HD finishes for the people standing beside you on the day.",
      button: "Ask for bridesmaid prices",
      items: site.bridesmaids.map(({ slug, name, tagline, includes }) => ({ slug, name, tagline, includes })),
    },
    more: { eyebrow: "8 services under one roof in Oulgaret", title: "Everything else for the big day" },
    cta: {
      title: "Share your event details",
      text: "We will reply on WhatsApp with availability and prices for the packages you are considering.",
      image: wix("9d55d"),
    },
  },

  portfolio: {
    hero: {
      eyebrow: "Our own work · no stock photos",
      title: "Bridal portfolio",
      text: "Muhurtham, engagement and reception looks we created for brides from Pondicherry and across Tamil Nadu. Tap any photo to see it larger.",
      button: "Ask for a look like these",
    },
    gallery: { photos: site.portfolio.map(photo) },
    cta: {
      title: "Love a look? Let's plan yours",
      text: "Send us a screenshot of the look you like with your wedding date, and we will suggest the right package.",
      image: wix("273b5"),
    },
  },

  about: {
    founder: { eyebrow: "Meet the founder", name: site.founder.name, role: site.founder.role, bio: site.founder.bio, image: wix(site.founder.photo) },
    team: {
      title: "Meet Menan’s team",
      text: "The women behind every Menan Makeovers look.",
      items: site.team.map((p) => ({ name: p.name, role: p.role, skills: p.skills, image: wix(p.photo) })),
    },
    story: {
      eyebrow: "Our story · Pondicherry",
      title: "Every beautiful journey begins with a humble dream",
      quote: "Every bride who walks into Menan Makeovers should feel relaxed, confident and completely stress-free.",
      signature: "The Menan Makeovers team",
      paragraphs: [
        "Menan Makeovers was born in the most personal space of all — a small room at home. With just a single chair, a mirror and a basic vanity setup, we stepped into the world of beauty with passion and determination, beginning our journey as a freelance makeup service.",
        "Our love for the craft pushed us to constantly learn and evolve. We trained under various mentors across Tamil Nadu and completed numerous professional courses — both online and offline — refining our skills and understanding the art of makeup in its finest form.",
        "The first year was all about relentless hard work, freelancing tirelessly and building our foundation client by client. With the unwavering support of our family, that small dream slowly transformed into something bigger — the birth of Menan Makeovers Studio.",
        "Our vision was always clear: every bride who walks into Menan Makeovers should feel relaxed, confident and completely stress-free. We wanted to create a space where a bride could find every service she needs under one roof, allowing her to simply trust us and enjoy her special moments.",
        "Professionalism, hygiene and certified services became the pillars of our studio. We carefully built a team of dedicated interns and artists, trained to uphold the highest standards of quality and professionalism.",
        "Today, after 4+ years and 100+ beautiful brides, Menan Makeovers has grown into a trusted bridal studio in Pondicherry. What makes us special is our commitment to staying ahead of trends, constantly evolving our makeup and hair techniques, and maintaining premium quality in every detail.",
        "At Menan Makeovers, we believe beauty is not just about makeup — it’s about creating an experience. And as a team, we continue to work passionately every day to keep raising our standards and make our brides’ most important moments truly unforgettable.",
      ],
    },
    stats: {
      items: [
        { value: "4+ years", label: "in bridal makeup, from freelance artist to studio" },
        { value: "100+ brides", label: "styled for muhurtham, engagement and reception" },
        { value: "One roof", label: "makeup, hair, saree, jewellery, flowers, mehandi and nails" },
      ],
    },
    crew: {
      eyebrow: "A trained team of artists",
      title: "The team behind every look",
      text: "Every artist and intern in the studio is trained to the same standards of quality, hygiene and professionalism, so your bridal morning feels the same whoever is holding the brush.",
      photos: [photo("ec90d"), photo("56038")],
    },
  },

  contact: {
    hero: {
      eyebrow: "Oulgaret, Puducherry · by appointment",
      title: "Check your date with us",
      text: "WhatsApp is the quickest way to reach us. You can also call or send the enquiry form with your date and functions.",
    },
    cards: { whatsappTitle: "WhatsApp", whatsappText: "send your date and functions", callTitle: "Call the studio", visitTitle: "Visit the studio" },
    form: { title: "Send an enquiry", text: "Tell us your date, the occasion and anything you have in mind for your look." },
  },

  booking: {
    hero: {
      eyebrow: "Bridal bookings · Pondicherry",
      title: "Book your wedding date",
      text: "Bridal bookings are confirmed personally, so we can plan the timing of every function with you. Start on WhatsApp or with the enquiry form.",
      primaryButton: "Book on WhatsApp",
      secondaryButton: "Use the enquiry form",
    },
    steps: { title: "How booking works", items: steps },
  },

  footer: {
    cta: {
      eyebrow: "Oulgaret, Puducherry · by appointment",
      title: "Check your muhurtham date before it fills up",
      text: "Send your wedding date and functions on WhatsApp and we will reply with availability and package prices.",
      whatsappButton: "WhatsApp us",
      image: wix("76f29"),
    },
    about: { text: "Bridal makeup, hair, saree draping, mehandi and rental jewellery in Pondicherry." },
    columns: { visitTitle: "Visit", contactTitle: "Contact", exploreTitle: "Explore" },
  },
};

const out = JSON.stringify(defaults, null, 2) + "\n";
writeFileSync(new URL("../src/content/defaults.json", import.meta.url), out);
console.log("defaults.json written:", Object.keys(defaults).join(", "), `(${out.length} bytes)`);
