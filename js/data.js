/**
 * ===================================================================
 * Bloom&blush - Boutique Gifting & Floral Studio
 * Central Data & Configuration File
 * Founder: Siddhi Kokate | Location: Pimpri-Chinchwad, Pune
 * ===================================================================
 * 
 * OWNER NOTE:
 * You can easily update your phone number, Instagram handle, and business details
 * right here. No database or coding knowledge required!
 */

const CONFIG = {
  brandName: "Bloom&blush",
  tagline: "Thoughtfully Crafted. Beautifully Presented.",
  founder: "Siddhi Kokate",
  location: "Pimpri-Chinchwad, Pune, Maharashtra",
  addressShort: "Pimpri-Chinchwad, Pune",
  // Active WhatsApp number (+91 81808 79442)
  whatsappNumber: "918180879442",
  // Public live site URL used for shareable WhatsApp product links when testing locally
  publicSiteUrl: "https://www.blushnbloomm.in",
  instagramHandle: "@blushnbloomm.in",
  instagramUrl: "https://www.instagram.com/blushnbloomm.in?stkn=MTJxbzE1bHU5czRwNA==",
  businessHours: "Monday to Sunday: 10:00 AM – 8:00 PM IST",
  // Configurable endpoint for syncing with your alternate admin website
  productsApiUrl: "products.json",
  serviceArea: "Pimpri-Chinchwad, Pune & Delivery across India for Select Creations",
  leadTimeNotice: "Each creation is handcrafted on order. Advance booking is recommended."
};

let COLLECTIONS = [
  {
    id: "money-garlands",
    title: "Money Garlands",
    subtitle: "Auspicious & Ceremonial",
    description: "Intricately pleated currency garlands woven with velvet roses, gold zari lace, and lustrous pearls for weddings and milestone celebrations.",
    image: "assets/images/money_garland.jpg",
    itemCount: "Custom Denominations Available"
  },
  {
    id: "bouquets",
    title: "Artisanal Bouquets",
    subtitle: "Fresh & Preserved Florals",
    description: "Hand-tied floral poetry combining deep wine roses, blush ranunculus, and cascading velvet ribbons tailored for proposals and weddings.",
    image: "assets/images/editorial_bouquet.jpg",
    itemCount: "Bespoke Floral Styling"
  },
  {
    id: "customized-hampers",
    title: "Customized Hampers",
    subtitle: "Curated Luxury Boxes",
    description: "Opulent presentation hampers in velvet and gold detailing, featuring handpicked gourmet delights, artisanal candles, and dried botanicals.",
    image: "assets/images/luxury_hamper.jpg",
    itemCount: "Personalized Selection"
  },
  {
    id: "wedding-gifting",
    title: "Wedding & Celebration Gifting",
    subtitle: "Trousseau & Royal Packaging",
    description: "Majestic bridal trays, trousseau packing, and ceremonial gifts that honor timeless Indian wedding traditions with modern elegance.",
    image: "assets/images/wedding_trousseau.jpg",
    itemCount: "Bridal & Family Trays"
  },
  {
    id: "customized-gifts",
    title: "Customized Gifts",
    subtitle: "Personalized Keepsakes",
    description: "Handcrafted wooden keepsake boxes, calligraphy wax-sealed tokens, and celebratory favors customized with personal names and initials.",
    image: "assets/images/customized_gifts.jpg",
    itemCount: "Made-to-Order"
  },
  {
    id: "luxury-addons",
    title: "Luxury Add-ons",
    subtitle: "Cloches, Accents & Keepsakes",
    description: "Everlasting botanical domes, scented wax medallions, calligraphy keepsakes, and bespoke ceremonial accents.",
    image: "assets/images/floral_dome.jpg",
    itemCount: "Artisanal Accents"
  }
];

let PRODUCTS = [];

// Production safety filter: Ensures obsolete mock products never re-appear anywhere
const FAKE_PRODUCT_IDS = new Set([
  'royal-sovereign-money-garland',
  'blush-petal-bridal-bouquet',
  'velvet-reverie-luxury-hamper',
  'raas-bridal-trousseau-tray',
  'eternal-rose-glass-cloche',
  'pastel-bliss-ceremony-garland',
  'bespoke-sandalwood-keepsake-box',
  'celebration-floral-gift-suite',
  'royal-wedding-mandap-decor',
  'grand-rajputana-money-garland',
  'gold-leaf-keepsake-box'
]);

function isFakeProduct(prod) {
  if (!prod) return true;
  if (typeof prod === 'string') return FAKE_PRODUCT_IDS.has(prod);
  if (prod.id && FAKE_PRODUCT_IDS.has(prod.id)) return true;
  if (typeof prod.id === 'string' && (prod.id.includes('copy') || prod.id.includes('heritage-flora') || prod.id.includes('test-'))) return true;
  return false;
}


const OCCASIONS = [
  {
    title: "Weddings & Baraat",
    description: "Grand money garlands, royal trousseau trays, and showstopping bridal bouquets crafted for Pune's most magnificent weddings.",
    image: "assets/images/money_garland.jpg"
  },
  {
    title: "Engagements & Roka",
    description: "Intimate ring ceremony trays, romantic bouquets, and personalized gift boxes celebrating the beginning of forever.",
    image: "assets/images/editorial_bouquet.jpg"
  },
  {
    title: "Milestone Birthdays",
    description: "Thoughtfully curated celebration hampers and custom currency garlands honoring 25th, 50th, and 75th milestones.",
    image: "assets/images/luxury_hamper.jpg"
  },
  {
    title: "Anniversaries",
    description: "Eternal preserved rose cloches and keepsake boxes that preserve love and memories across the years.",
    image: "assets/images/floral_dome.jpg"
  },
  {
    title: "Baby Showers & Naming",
    description: "Pastel ceremony garlands, customized baby hampers, and delicate floral keepsakes for baby arrival celebrations.",
    image: "assets/images/pastel_garland.jpg"
  },
  {
    title: "Festivals & Poojas",
    description: "Auspicious festive trays, handcrafted dry fruit boxes, and celebratory gifts for Diwali, Ganesh Utsav, and Navratri.",
    image: "assets/images/wedding_trousseau.jpg"
  },
  {
    title: "Traditional Ceremonies",
    description: "Housewarmings (Vastu Shanti), thread ceremonies (Upanayana), and auspicious family ceremonies.",
    image: "assets/images/customized_gifts.jpg"
  },
  {
    title: "Corporate & VIP Gifting",
    description: "Distinguished executive hampers and bespoke festive boxes for Pune businesses seeking artisanal quality.",
    image: "assets/images/hero.jpg"
  }
];

let PORTFOLIO_ITEMS = [
  {
    id: "port-reel-dd3ozl8kbw8",
    title: "Sacred Lalbaugcha Raja Currency Garland",
    category: "Garlands",
    image: "assets/reels/Dd3Ozl8KBW8.jpg",
    videoUrl: "assets/reels/Dd3Ozl8KBW8.mp4",
    linkUrl: "https://www.instagram.com/reel/Dd3Ozl8KBW8/",
    shortcode: "Dd3Ozl8KBW8",
    caption: "Muze ye dilao na🥹💗\n@blushnbloomm.in \n#viral #reels #trending #bouquet #hampers",
    tags: ["Garlands", "Money Garlands", "Wedding", "Groom Styling"],
    duration: "0:15",
    aspect: "9:16",
    span: "col-span-2 row-span-2",
    featured: true,
    createdAt: 1738100000000
  },
  {
    id: "port-reel-ddinv2hkpe1",
    title: "Opulent Velvet Bridal Trousseau Suite",
    category: "Bridal",
    image: "assets/reels/DdInv2hKpE1.jpg",
    videoUrl: "assets/reels/DdInv2hKpE1.mp4",
    linkUrl: "https://www.instagram.com/reel/DdInv2hKpE1/",
    shortcode: "DdInv2hKpE1",
    caption: "Unrgent garlands available, कोऱ्या नोटा available 🫶🏻\nतुमच्या लाडक्या बाप्पा साठी आजच booking करा \n@blushnbloomm.in \n8180879442\n#viral #trending #dagdusheth #lalbaughcharaja #ganpatibappamorya",
    tags: ["Bridal", "Trousseau", "Ceremonial", "Wedding"],
    duration: "0:15",
    aspect: "9:16",
    span: "col-span-1 row-span-1",
    featured: true,
    createdAt: 1738050000000
  },
  {
    id: "port-reel-db41owdpwnl",
    title: "Sacred Ceremonial Offering Garland",
    category: "Garlands",
    image: "assets/reels/Db41OwdPwnL.jpg",
    videoUrl: "assets/reels/Db41OwdPwnL.mp4",
    linkUrl: "https://www.instagram.com/reel/Db41OwdPwnL/",
    shortcode: "Db41OwdPwnL",
    caption: "Sacred Devotional Garland offering for Lalbaugcha Raja, Mumbai. Handcrafted with authentic floral artistry and gold zari brocade.",
    tags: ["Garlands", "Devotional", "Ceremony", "Handcrafted"],
    duration: "0:29",
    aspect: "9:16",
    span: "col-span-1 row-span-1",
    featured: true,
    createdAt: 1738000000000
  },
  {
    id: "port-reel-dbkdeiouzjy",
    title: "Grand Floral Entry & Wedding Decor",
    category: "Decor",
    image: "assets/reels/DbkDEIouZJy.jpg",
    videoUrl: "assets/reels/DbkDEIouZJy.mp4",
    linkUrl: "https://www.instagram.com/reel/DbkDEIouZJy/",
    shortcode: "DbkDEIouZJy",
    caption: "दादा देशील ना 🥹❤️🫀\nRakshabandhan gift for sister \n@blushnbloomm.in \n📞 81808 79442\n#love #rakshabandhan #sister #brothers #gift",
    tags: ["Decor", "Floral Styling", "Wedding Decor", "Grand Entry"],
    duration: "0:15",
    aspect: "9:16",
    span: "col-span-1 row-span-2",
    featured: true,
    createdAt: 1737950000000
  },
  {
    id: "port-reel-dzr_p-rivdf",
    title: "Velvet Reverie Celebration Hamper",
    category: "Hampers",
    image: "assets/reels/DZr_p-RIvdf.jpg",
    videoUrl: "assets/reels/DZr_p-RIvdf.mp4",
    linkUrl: "https://www.instagram.com/reel/DZr_p-RIvdf/",
    shortcode: "DZr_p-RIvdf",
    caption: ".जिथे चरण तुझे दिसेल तिथे मस्तक माझे झुकेल 🙇‍♂️🌸\n.  Blessed..!🥹❤️\n#viral #fyb #ganpatibappa #birthday #viralreel",
    tags: ["Hampers", "Festive", "Luxury Gifting", "Customized"],
    duration: "0:15",
    aspect: "9:16",
    span: "col-span-1 row-span-1",
    featured: true,
    createdAt: 1737900000000
  },
  {
    id: "port-reel-dzdo5xloxn0",
    title: "Studio BTS & Artisan Flower Weaving",
    category: "Behind the Scenes",
    image: "assets/reels/DZdO5XLoxn0.jpg",
    videoUrl: "assets/reels/DZdO5XLoxn0.mp4",
    linkUrl: "https://www.instagram.com/reel/DZdO5XLoxn0/",
    shortcode: "DZdO5XLoxn0",
    caption: "Bappa….❤️🌸🙇🏻 Handcrafted with pure love in our studio.",
    tags: ["Behind the Scenes", "Studio BTS", "Artisanal", "Pune"],
    duration: "0:15",
    aspect: "9:16",
    span: "col-span-1 row-span-1",
    featured: true,
    createdAt: 1737850000000
  },
  {
    id: "port-reel-dv5c0ubcony",
    title: "Pastel Pearl Ceremony Garland",
    category: "Garlands",
    image: "assets/reels/DV5C0UbCOnY.jpg",
    videoUrl: "assets/reels/DV5C0UbCOnY.mp4",
    linkUrl: "https://www.instagram.com/reel/DV5C0UbCOnY/",
    shortcode: "DV5C0UbCOnY",
    caption: "Handcrafted Pastel Elegance 🌻🤍\n@blushnbloomm.in\n#viral #reels #instagood #trending #garlands",
    tags: ["Garlands", "Pastel", "Baby Shower", "Roka"],
    duration: "0:15",
    aspect: "9:16",
    span: "col-span-1 row-span-1",
    featured: true,
    createdAt: 1737800000000
  },
  {
    id: "port-reel-dvkxv4hdjv2",
    title: "Wine & Blush Bridal Posy Bouquet",
    category: "Bridal",
    image: "assets/reels/DVkXv4hDJV2.jpg",
    videoUrl: "assets/reels/DVkXv4hDJV2.mp4",
    linkUrl: "https://www.instagram.com/reel/DVkXv4hDJV2/",
    shortcode: "DVkXv4hDJV2",
    caption: "Har by @blushnbloomm.in 😍🫶🏻\n#foryou #foryoupage #instagram #viral #instadaily",
    tags: ["Bridal", "Bouquets", "Fresh Florals", "Bridal Entry"],
    duration: "0:15",
    aspect: "9:16",
    span: "col-span-1 row-span-1",
    featured: true,
    createdAt: 1737750000000
  }
];


const DEFAULT_ACHIEVEMENTS = [
  {
    id: "ach-lalbaugcha-raja-garland-1",
    title: "Sacred Garland Offering at Lalbaugcha Raja, Mumbai",
    category: "Milestone Reel",
    mediaType: "video",
    mediaUrl: "assets/videos/snapgram.io_398718527598.mp4",
    thumbnailUrl: "assets/images/reel_garland_preview.jpg",
    date: "Ganesh Utsav Milestone",
    badge: "👑 Divine Milestone",
    description: "An unforgettable blessed honor for Bloom&blush — our handcrafted auspicious ceremonial garland adorned on the sacred idol of Lalbaugcha Raja, Mumbai in the presence of millions of devotees.",
    featured: true,
    duration: "0:29",
    aspect: "9:16",
    linkUrl: "https://www.instagram.com/blushnbloomm.in?stkn=MTJxbzE1bHU5czRwNA==",
    createdAt: 1738000000000
  },
  {
    id: "ach-lalbaugcha-raja-garland-2",
    title: "3rd Auspicious Garland Adorned on Lalbaugcha Raja (तिसरा हार अर्पित)",
    category: "Milestone Reel",
    mediaType: "video",
    mediaUrl: "assets/videos/snapgram.io_399154073737.mp4",
    thumbnailUrl: "assets/images/reel_styling_preview.jpg",
    date: "Special Studio Dispatch",
    badge: "🌸 Sacred Devotion",
    description: "Handcrafted with heartfelt devotion and artisanal perfection in Pimpri-Chinchwad, Pune — our third ceremonial garland offering gracefully draped on Mumbai's iconic Lalbaugcha Raja.",
    featured: true,
    duration: "0:45",
    aspect: "9:16",
    linkUrl: "https://www.instagram.com/blushnbloomm.in?stkn=MTJxbzE1bHU5czRwNA==",
    createdAt: 1737900000000
  }
];

let ACHIEVEMENTS = [...DEFAULT_ACHIEVEMENTS];

const DEFAULT_HERO_CONFIG = {
  autoplaySeconds: 7,
  scriptText: "Gifts\nFlowers\nMemories\nForever",
  slides: [
    {
      id: "hero-slide-1",
      mediaType: "image",
      image: "assets/images/hero.jpg",
      videoUrl: "",
      videoPoster: "",
      alt: "Bloom&blush Luxury Gifting and Floral Suite",
      order: 1
    },
    {
      id: "hero-slide-2",
      mediaType: "image",
      image: "assets/images/wedding_trousseau.jpg",
      videoUrl: "",
      videoPoster: "",
      alt: "Opulent Velvet Bridal Trousseau Suite",
      order: 2
    },
    {
      id: "hero-slide-3",
      mediaType: "image",
      image: "assets/images/money_garland.jpg",
      videoUrl: "",
      videoPoster: "",
      alt: "Handcrafted Ceremonial Money Garland",
      order: 3
    }
  ]
};

let HERO_CONFIG = JSON.parse(JSON.stringify(DEFAULT_HERO_CONFIG));

/* ===================================================================
   Shared Product Media Helpers (Photo / Video Conditional Rendering)
   =================================================================== */
function _escapeMediaAttr(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function extractProductYouTubeId(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/i);
  return match ? match[1] : null;
}

function getProductMediaInfo(product) {
  const p = product || {};
  const rawImg = (p.image || '').trim();
  const videoUrl = (p.videoUrl || '').trim();
  const ytId = extractProductYouTubeId(videoUrl);
  const hasVideo = Boolean(videoUrl);
  const hasDirectVideo = hasVideo && !ytId;
  const ytThumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '';
  const poster = (p.videoPoster || '').trim() || rawImg || ytThumb || 'assets/images/hero.jpg';
  const hasPhoto = Boolean(rawImg || (p.videoPoster || '').trim() || ytThumb);
  const mode = p.mediaDisplay || 'auto';

  return {
    image: rawImg || poster,
    videoUrl,
    ytId,
    hasVideo,
    hasDirectVideo,
    hasPhoto,
    poster,
    mode,
    showVideoOnCard: hasDirectVideo && mode === 'video-first',
    enableHoverPreview: hasDirectVideo && mode === 'auto',
    defaultModalTab: (hasVideo && mode !== 'photo-first') ? 'video' : 'photo'
  };
}

function renderProductCardMediaHtml(product, options = {}) {
  const info = getProductMediaInfo(product);
  const alt = _escapeMediaAttr(options.alt || `${(product && product.name) || 'Creation'} - Bloom&blush`);
  const badgeHtml = product && product.badge
    ? `<span class="featured-badge-overlay"${options.badgeStyle ? ` style="${options.badgeStyle}"` : ''}>${_escapeMediaAttr(product.badge)}</span>`
    : '';
  const videoBadgeHtml = info.hasVideo
    ? `<span class="prod-video-pill" aria-label="Video available">
        <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
        <span>${info.showVideoOnCard ? 'Playing' : 'Video'}</span>
      </span>`
    : '';

  if (info.showVideoOnCard) {
    return `
      ${badgeHtml}
      <video class="prod-card-video" src="${_escapeMediaAttr(info.videoUrl)}" poster="${_escapeMediaAttr(info.poster)}" muted loop playsinline autoplay preload="metadata" aria-label="${alt}"></video>
      ${videoBadgeHtml}
    `;
  }

  return `
    ${badgeHtml}
    <img src="${_escapeMediaAttr(info.image)}" alt="${alt}" loading="lazy" onerror="this.src='assets/images/hero.jpg'">
    ${videoBadgeHtml}
  `;
}

function bindProductCardHoverVideos(container) {
  if (!container || typeof window === 'undefined') return;
  const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!canHover) return;

  container.querySelectorAll('[data-hover-video]').forEach(mediaBox => {
    if (mediaBox.dataset.hoverBound === 'true') return;
    mediaBox.dataset.hoverBound = 'true';
    const src = mediaBox.dataset.hoverVideo;
    if (!src) return;

    const card = mediaBox.closest('article') || mediaBox;
    let hoverVid = null;

    card.addEventListener('mouseenter', () => {
      if (!hoverVid) {
        hoverVid = document.createElement('video');
        hoverVid.className = 'prod-card-hover-video';
        hoverVid.src = src;
        hoverVid.muted = true;
        hoverVid.loop = true;
        hoverVid.playsInline = true;
        hoverVid.preload = 'auto';
        hoverVid.setAttribute('aria-hidden', 'true');
        mediaBox.appendChild(hoverVid);
      }
      hoverVid.play().then(() => {
        if (hoverVid) hoverVid.classList.add('is-playing');
      }).catch(() => {});
    });

    card.addEventListener('mouseleave', () => {
      if (hoverVid) {
        hoverVid.classList.remove('is-playing');
        hoverVid.pause();
      }
    });
  });
}

function clearProductModalMedia(galleryEl) {
  if (!galleryEl) return;
  galleryEl.querySelectorAll('video').forEach(v => {
    try {
      v.pause();
      v.removeAttribute('src');
      v.load();
    } catch (_) {}
  });
  galleryEl.querySelectorAll('iframe').forEach(f => {
    try { f.src = 'about:blank'; } catch (_) {}
  });
}

function renderProductModalGallery(galleryEl, product) {
  if (!galleryEl || !product) return;
  clearProductModalMedia(galleryEl);

  const info = getProductMediaInfo(product);
  const alt = _escapeMediaAttr(`${product.name || 'Creation'} - Bloom&blush`);

  if (!info.hasVideo) {
    galleryEl.classList.remove('has-video-mode');
    galleryEl.innerHTML = `<img src="${_escapeMediaAttr(info.image)}" alt="${alt}" id="modal-img" onerror="this.src='assets/images/hero.jpg'">`;
    return;
  }

  galleryEl.classList.add('has-video-mode');
  const initialTab = info.defaultModalTab;

  const videoMarkup = info.ytId
    ? `<iframe class="modal-product-iframe" src="https://www.youtube.com/embed/${_escapeMediaAttr(info.ytId)}?rel=0&playsinline=1" title="${alt}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
    : `<div class="modal-video-stage">
        <video id="modal-product-video" class="modal-product-video" src="${_escapeMediaAttr(info.videoUrl)}" poster="${_escapeMediaAttr(info.poster)}" controls playsinline loop muted preload="metadata" aria-label="${alt} video"></video>
        <button type="button" class="modal-vid-sound-btn" id="btn-modal-vid-sound" aria-label="Toggle video sound">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27l4.73 4.73H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
          <span>Tap for Sound</span>
        </button>
      </div>`;

  const switcherHtml = info.hasPhoto
    ? `<div class="modal-media-switcher" role="tablist" aria-label="Product media view">
        <button type="button" class="modal-media-tab ${initialTab === 'video' ? 'active' : ''}" data-media-tab="video" role="tab" aria-selected="${initialTab === 'video'}">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
          <span>Video</span>
        </button>
        <button type="button" class="modal-media-tab ${initialTab === 'photo' ? 'active' : ''}" data-media-tab="photo" role="tab" aria-selected="${initialTab === 'photo'}">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
          <span>Photo</span>
        </button>
      </div>`
    : '';

  galleryEl.innerHTML = `
    <div class="modal-media-panel" data-panel="video" style="display: ${initialTab === 'video' ? 'flex' : 'none'};">
      ${videoMarkup}
    </div>
    <div class="modal-media-panel" data-panel="photo" style="display: ${initialTab === 'photo' ? 'flex' : 'none'};">
      <img src="${_escapeMediaAttr(info.image)}" alt="${alt}" id="modal-img" onerror="this.src='assets/images/hero.jpg'">
    </div>
    ${switcherHtml}
  `;

  const videoEl = galleryEl.querySelector('#modal-product-video');
  const soundBtn = galleryEl.querySelector('#btn-modal-vid-sound');

  if (videoEl && initialTab === 'video') {
    videoEl.play().catch(() => {});
  }

  if (soundBtn && videoEl) {
    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      videoEl.muted = !videoEl.muted;
      if (!videoEl.muted) {
        soundBtn.innerHTML = `
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
          <span>Sound On</span>
        `;
        videoEl.play().catch(() => {});
      } else {
        soundBtn.innerHTML = `
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27l4.73 4.73H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
          <span>Tap for Sound</span>
        `;
      }
    });
  }

  galleryEl.querySelectorAll('.modal-media-tab').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const target = btn.dataset.mediaTab;
      galleryEl.querySelectorAll('.modal-media-tab').forEach(t => {
        const isActive = t.dataset.mediaTab === target;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      galleryEl.querySelectorAll('.modal-media-panel').forEach(panel => {
        panel.style.display = panel.dataset.panel === target ? 'flex' : 'none';
      });
      if (target === 'video') {
        if (videoEl) videoEl.play().catch(() => {});
      } else {
        if (videoEl) videoEl.pause();
      }
    });
  });
}

/**
 * Detect localhost, loopback, or private LAN hostnames that cannot be opened by others on WhatsApp
 */
function isLocalOrPrivateHost(hostname) {
  if (!hostname) return true;
  const h = hostname.toLowerCase();
  return (
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '0.0.0.0' ||
    h === '::1' ||
    h === '[::1]' ||
    h.endsWith('.local') ||
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h) ||
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(h) ||
    /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(h)
  );
}

/**
 * Build a direct, publicly openable shareable link for a product modal.
 * Uses the active public origin when deployed (e.g. www.blushnbloomm.in or blushnbloomm.vercel.app),
 * and falls back to CONFIG.publicSiteUrl when previewing on localhost/LAN/file://.
 */
function getProductShareUrl(productId) {
  const fallbackBase = (typeof CONFIG !== 'undefined' && CONFIG.publicSiteUrl)
    ? CONFIG.publicSiteUrl.replace(/\/+$/, '')
    : 'https://www.blushnbloomm.in';
  if (!productId) return `${fallbackBase}/`;

  const safeId = encodeURIComponent(String(productId));
  if (typeof window !== 'undefined' && window.location) {
    const { origin, protocol, hostname, pathname, search } = window.location;
    const isHttp = protocol === 'https:' || protocol === 'http:';
    const isPublicHttp = isHttp && origin && origin !== 'null' && !isLocalOrPrivateHost(hostname);
    const base = isPublicHttp ? origin.replace(/\/+$/, '') : fallbackBase;
    const normalizedPath = (!isHttp || !pathname || pathname === '/index.html') ? '/' : pathname;
    const normalizedSearch = isHttp ? (search || '') : '';
    return `${base}${normalizedPath}${normalizedSearch}#product-${safeId}`;
  }
  return `${fallbackBase}/#product-${safeId}`;
}

/**
 * Extract and safely decode a product ID from a URL hash (#product-<id>)
 */
function getProductIdFromHash(hashValue) {
  const hash = typeof hashValue === 'string'
    ? hashValue
    : (typeof window !== 'undefined' && window.location ? window.location.hash : '');
  if (!hash || !hash.startsWith('#product-')) return null;
  const rawId = hash.slice('#product-'.length);
  if (!rawId) return null;
  try {
    return decodeURIComponent(rawId);
  } catch (_) {
    return rawId;
  }
}

/**
 * Build the WhatsApp "I'm Interested" URL for a specific product, including its direct clickable link
 */
function buildProductWhatsAppUrl(product, formattedPrice) {
  const name = typeof product === 'string' ? product : (product && product.name ? product.name : 'this creation');
  const productId = product && typeof product === 'object' ? product.id : '';
  const priceText = formattedPrice || (product && typeof product === 'object'
    ? (product.priceFormatted || (product.price && Number(product.price) > 0 ? `₹${Number(product.price).toLocaleString('en-IN')}` : 'Price on Request'))
    : '');
  const hasSpecificPrice = priceText && priceText !== 'Price on Request' && priceText !== 'Custom';
  const priceSnippet = hasSpecificPrice ? ` (${priceText})` : '';
  const enquiryAspect = hasSpecificPrice ? 'customization options and availability' : 'pricing, customization options and availability';
  const productLink = productId ? getProductShareUrl(productId) : '';
  const linkSection = productLink ? `\n\nProduct Link:\n${productLink}` : '';
  const message = `Hello Siddhi, I am interested in the *${name}*${priceSnippet} from Bloom&blush. Could you please share details regarding ${enquiryAspect}?${linkSection}\n\nThank you!`;
  const phone = (typeof CONFIG !== 'undefined' && CONFIG.whatsappNumber) ? CONFIG.whatsappNumber : '918180879442';
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}


