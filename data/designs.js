// ─────────────────────────────────────────────────────────────
//  THE ONLY FILE YOU NEED TO EDIT TO ADD WORK.
// ─────────────────────────────────────────────────────────────

import { sizes } from './sizes.js';   // made by make_previews.py (image width/height)

export const profile = {
  name: 'Gargee Kakaty',
  avatar: 'assets/duck.svg',
  portrait: 'assets/images/avaG_Swag_web.jpg',
  bio: 'Greetings Traveller! I am but a humble artist who designs identities, posters and digital art for small studios, events and communities. My pronouns are Artist/Duck. I absolutely love creating illustrations (digital or traditional) and Ducks. Below is an illustration of myself by me, thank you.',
  email: 'gargeekakaty161@gmail.com',
  links: [
    { label: 'Instagram', url: 'https://instagram.com/afawn16' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/gargee-kakaty-b20124323/' },
  ],
};

// Tab order = folder names inside assets/images/. Designs match on exact text.
export const categories = [
  'Banner Designs', 'Brochure Design', 'Digital Art', 'Logos', 'Brand Guides', 'Photo Manipulation',
  'UI (Figma)', 'Book Cover Designs', 'Event Posters', 'Vector Art',
];

/* ── How entries work ────────────────────────────────────────
   Each line:  folderName(file, title, tags, extras)
   • Images are read from assets/images/<folder>/<file>.
   • PDFs can't show in the grid, so for any .pdf the card uses a JPG preview with the
     same name (Book_Cover.pdf → Book_Cover.jpg, same folder). Run make_previews.py to
     create them. The PDF itself is linked on the design's page as "View full PDF".
   • Optional extras: { description, philosophy, tools: [], date: 'YYYY-MM-DD', alt, width, height }
     Empty ones are simply hidden on the design page. */

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const folder = (cat) => (file, title, tags = [], extra = {}) => {
  const isPdf = /\.pdf$/i.test(file);
  const path = (f) => encodeURI(`assets/images/${cat}/${f}`);
  const shown = isPdf ? file.replace(/\.pdf$/i, '.jpg') : file;
  const size = sizes[`${cat}/${shown}`];
  return {
    id: slug(`${cat}-${file.replace(/\.[^.]+$/, '')}`),
    title,
    category: cat,
    image: path(isPdf ? file.replace(/\.pdf$/i, '.jpg') : file),
    ...(isPdf ? { pdf: path(file) } : {}),
    tags,
    tools: [],
    description: '',
    philosophy: '',
    ...(size ? { width: size[0], height: size[1] } : {}),
    ...extra,
  };
};

const banner   = folder('Banner Designs');
const brochure = folder('Brochure Design');
const art      = folder('Digital Art');
const logo     = folder('Logos');
const brand    = folder('Brand Guides');
const photo    = folder('Photo Manipulation');
const ui       = folder('UI (Figma)');
const book     = folder('Book Cover Designs');
const poster   = folder('Event Posters');
const vector   = folder('Vector Art');

export const designs = [
  // ── Banner Designs
  banner('Banner AI-ML.png', 'AI-ML Banner', ['banner', 'ai-ml']),
  banner('Banner Artistry.png', 'Artistry Banner', ['banner', 'artistry']),
  banner('Banner CFD.png', 'CFD Banner', ['banner', 'cfd']),
  banner('banner fcs.png', 'FCS Banner', ['banner', 'fcs']),
  banner('Banner GenAI.png', 'GenAI Banner', ['banner', 'genai']),
  banner('Banner Ideathon.png', 'Ideathon Banner', ['banner', 'ideathon']),
  banner('IEEE TALK.png', 'IEEE Talk', ['banner', 'ieee', 'talk']),
  banner('STUDY JAM.png', 'Study Jam', ['banner', 'study-jam']),

  // ── Brochure Design (PDFs)
  brochure('NewsletterDesign.pdf', 'Newsletter Design', ['newsletter', 'print', 'layout']),
  brochure('BrochureDesign.pdf', 'Brochure Design', ['brochure', 'print', 'layout']),
  brochure('NewspaperLayout.pdf', 'Newspaper Layout', ['newspaper', 'print', 'layout']),

  // ── Digital Art
  art('3amorg.png', '3amorg', ['illustration', 'sketch']),
  art('abhiron.png', 'Abhiron', ['illustration', 'sketch']),
  art('Bougainvilliea.png', 'Bougainvillea', ['illustration', 'floral']),
  art('butterfly.png', 'Butterfly', ['illustration', 'butterfly']),
  art('Char01.png', 'Character 01', ['illustration', 'character', 'sketch']),
  art('Char02.png', 'Character 02', ['illustration', 'character', 'sketch']),
  art('chibi_Me_bg.png', 'Chibi Me', ['illustration', 'character', 'chibi']),
  art('daisy.png', 'Daisy', ['illustration', 'floral']),
  art('foxy.jpeg', 'Foxy', ['illustration', 'character']),
  art('icarus.png', 'Icarus', ['illustration', 'mythology']),
  art('paranoia.png', 'Paranoia', ['illustration', 'dark']),
  art('snowy_hills.png', 'Snowy Hills', ['illustration', 'landscape']),
  art('sunflower.png', 'Sunflower', ['illustration', 'floral']),
  art('yao_plain.png', 'Yao', ['illustration', 'character']),
  art('avatar01.png', 'Avatar 01', ['illustration', 'avatar', 'character']),
  art('duck.jpg', 'Duck', ['illustration', 'animal']),
  art('FCS_mascot.png', 'FCS Mascot', ['illustration', 'mascot', 'fcs']),
  art('fcsbeckk.png', 'FCS Bee', ['illustration', 'mascot', 'fcs']),
  art('horsey.png', 'Horsey', ['illustration', 'animal']),
  art('kattt.png', 'Katt', ['illustration', 'animal']),
  art('MIKUUUU.png', 'Miku', ['illustration', 'character', 'fan-art']),
  art('witsign.png', 'Goose', ['illustration', 'animal']),

  // ── Logos
  logo('Logo_Artistry.png', 'Artistry', ['logo', 'branding', 'artistry']),
  logo('Logo_Circuitronix.png', 'Circuitronix', ['logo', 'branding']),
  logo('Logo_GenAI.png', 'GenAI', ['logo', 'branding', 'genai']),
  logo('Logo_Nestique.png', 'Nestique', ['logo', 'branding']),
  logo('UPAGRAHA.png', 'Upagraha', ['logo', 'branding']),

  // ── Brand Guides (PDF)
  brand('FCS Brand Guide 2.0.pdf', 'FCS Brand Guide 2.0', ['brand-guide', 'branding', 'fcs']),

  // ── Photo Manipulation
  photo('cinematic_edit.jpg', 'Cinematic Edit', ['photo-editing', 'cinematic']),
  photo('color_extraction.jpg', 'Colour Extraction', ['photo-editing', 'colour']),
  photo('double_exposure.jpg', 'Double Exposure', ['photo-editing', 'double-exposure']),
  photo('night_manipulation.jpg', 'Night Manipulation', ['photo-editing', 'night']),

  // ── UI (Figma)
  ui('infocard.pdf', 'Infocard', ['ui', 'figma']),
  ui('nothing_newui.pdf', 'Nothing OS UI Concept', ['ui', 'figma', 'concept']),
  ui('Onboarding.pdf', 'Onboarding Screens', ['ui', 'figma', 'mobile']),
  ui('travel_app.pdf', 'Travel App', ['ui', 'figma', 'mobile']),
  // TODO: CommunoHeal, Nova (ongoing) and OmniBus are folders: see notes, then add them here.

  // ── Book Cover Designs
  book('13 (430 x 712 px).png', '13', ['book-cover'], { width: 430, height: 712 }),
  book('Book_Cover.pdf', 'Book Cover', ['book-cover']),
  book('Kalopsia.png', 'Kalopsia', ['book-cover']),
  book('Life of an Indian teenager.png', 'Life of an Indian Teenager', ['book-cover']),
  book('Pitch_Black_Butterfly.png', 'Pitch Black Butterfly', ['book-cover', 'butterfly']),
  book('Rants and Roasts (430 x 712 px).png', 'Rants and Roasts', ['book-cover'], { width: 430, height: 712 }),

  // ── Event Posters
  poster('Bamboo_Craft.pdf', 'Bamboo Craft', ['poster', 'craft', 'workshop']),
  poster('Blockchain.png', 'Blockchain', ['poster', 'tech']),
  poster('Cypher.png', 'Cypher', ['poster', 'tech']),
  poster('FCS_POST2.png', 'FCS Post 2', ['poster', 'fcs']),
  poster('Hackathon Poster.png', 'Hackathon Poster', ['poster', 'hackathon', 'tech']),
  poster('HandMadeHero.png', 'Handmade Hero', ['poster', 'tech']),
  poster('ideathon.png', 'Ideathon', ['poster', 'ideathon', 'tech']),
  poster('Poster_Comic.pdf', 'Comic Poster', ['poster', 'comic']),
  poster('posterhhv2.png', 'Poster HH v2', ['poster']),
  poster('Tech_Quiz.png', 'Tech Quiz', ['poster', 'quiz', 'tech']),
  poster('Workshop Poster.png', 'Workshop Poster', ['poster', 'workshop']),

  // ── Vector Art
  vector('abstractbutterfly.png', 'Abstract Butterfly', ['vector', 'butterfly', 'abstract'], {tools: ['Inkscape']}),
  vector('Artistry.png', 'Artistry', ['vector', 'artistry'], {tools: ['Inkscape']}),
  vector('bottle_mug.png', 'Bottle', ['vector', 'product'], {tools: ['Inkscape']}),
  vector('mug.png', 'Mug', ['vector', 'product'], {tools: ['Inkscape']}),
  vector('cup.png', 'Cup', ['vector', 'product'], {tools: ['Inkscape']}),
  vector('bridge-colored.png', 'Coloured Bridge', ['vector', 'landscape'], {tools: ['Inkscape']}),
  vector('IconPackOpenFOAM.png', 'OpenFOAM Icon Pack', ['vector', 'icons', 'openfoam'], {tools: ['Inkscape']}),
  vector('Illustration_lapi.pdf', 'Lapi Illustration', ['vector', 'illustration'], {tools: ['Inkscape']}),
  vector('landscape.svg', 'Landscape', ['vector', 'landscape'], {tools: ['Inkscape']}),
  vector('Mridangini_patterns_share-01.png', 'Mridangini Pattern 01', ['vector', 'pattern', 'mridangini'], {tools: ['Inkscape']}),
  vector('Mridangini_patterns_share-04.png', 'Mridangini Pattern 04', ['vector', 'pattern', 'mridangini'], {tools: ['Inkscape']}),
  vector('Mridangini_patterns_share-05.png', 'Mridangini Pattern 05', ['vector', 'pattern', 'mridangini'], {tools: ['Inkscape']}),
  vector('Mridangini_patterns_share-06.png', 'Mridangini Pattern 06', ['vector', 'pattern', 'mridangini'], {tools: ['Inkscape']}),
  vector('Mridangini_patterns_share-07.png', 'Mridangini Pattern 07', ['vector', 'pattern', 'mridangini'], {tools: ['Inkscape']}),
  vector('pc.png', 'PC', ['vector', 'icons'], {tools: ['Inkscape']}),
  vector('vectordog.png', 'Vector Dog', ['vector', 'animal'], {tools: ['Inkscape']}),
];