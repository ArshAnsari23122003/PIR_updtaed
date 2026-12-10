import logo from './logo.png'
import hero from './hero.png'
import receptionWall from './reception-wall.png'
import leftWall from './left-wall.png'
import rightWall from './right-wall.png'
import floor from './floor.png'
import doors from './doors.png'
import ceiling from './ceiling.png'

// Auto-discover any newly dropped images in src/assets/ without breaking builds if not added yet
const localModules = import.meta.glob('./*.{png,jpg,jpeg,webp,avif,svg}', {
  eager: true,
  import: 'default',
})

const pick = (baseNames, fallback) => {
  for (const name of baseNames) {
    for (const ext of ['webp', 'png', 'jpg', 'jpeg', 'avif']) {
      const key = `./${name}.${ext}`
      if (localModules[key]) return localModules[key]
    }
  }
  return fallback
}

export const assets = {
  logo,
  hero: pick(['hero-banner', 'hero'], hero),
  receptionWall,
  leftWall,
  rightWall,
  floor,
  doors,
  ceiling,
  logoAlt: 'print it red - every print, made with junoon.',

  // Showcase Cards (RockstarScrollShowcase)
  showcase01: pick(['showcase-01-rigid-box', 'showcase-01'], hero),
  showcase02: pick(['showcase-02-visiting-cards', 'showcase-02'], receptionWall),
  showcase03: pick(['showcase-03-uv-stickers', 'showcase-03'], doors),
  showcase04: pick(['showcase-04-paper-bags', 'showcase-04'], floor),
  showcase05: pick(['showcase-05-invitations', 'showcase-05'], ceiling),

  // Home Category Cards
  catStationery: pick(['cat-business-stationery'], 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?q=80&w=800&auto=format&fit=crop'),
  catMarketing: pick(['cat-marketing-signage'], 'https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=800&auto=format&fit=crop'),
  catPackaging: pick(['cat-rigid-packaging'], 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=800&auto=format&fit=crop'),
  catSignage: pick(['cat-signage-cards'], 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=800&auto=format&fit=crop'),

  // Rigid Box Showcase
  rigidBoxImg: pick(['rigid-box'], 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1000&auto=format&fit=crop'),
  corrugatedBoxImg: pick(['corrugated-box'], 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=1000&auto=format&fit=crop'),
  artPaperBoxImg: pick(['art-paper-box'], 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1000&auto=format&fit=crop'),

  // Portfolio Grid (WhyPrintItRed)
  portfolio01: pick(['portfolio-01-business-cards'], 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=800'),
  portfolio02: pick(['portfolio-02-gold-foil-cards'], 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=800'),
  portfolio03: pick(['portfolio-03-outdoor-billboard'], 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1200'),
  portfolio04: pick(['portfolio-04-rigid-boxes'], 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&q=80&w=800'),
  portfolio05: pick(['portfolio-05-wedding-invitations'], 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800'),
  portfolio06: pick(['portfolio-06-lanyards-id'], 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=800'),
  portfolio07: pick(['portfolio-07-large-banner'], 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&q=80&w=800'),
  portfolio08: pick(['portfolio-08-product-packaging'], 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&q=80&w=800'),
  portfolio09: pick(['portfolio-09-thank-you-cards'], 'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&q=80&w=800'),
  portfolio10: pick(['portfolio-10-luxury-black-gold'], 'https://images.unsplash.com/photo-1620987278429-ab178d6eb547?auto=format&fit=crop&q=80&w=800'),

  // Workshop Machinery Wall (12)
  workshop01: pick(['workshop-01-digital-press'], 'https://picsum.photos/id/1015/600/400'),
  workshop02: pick(['workshop-02-flatbed-cutter'], 'https://picsum.photos/id/1025/600/400'),
  workshop03: pick(['workshop-03-wide-format'], 'https://picsum.photos/id/1039/600/400'),
  workshop04: pick(['workshop-04-uv-flatbed'], 'https://picsum.photos/id/1043/600/400'),
  workshop05: pick(['workshop-05-dtf-stickers'], 'https://picsum.photos/id/1044/600/400'),
  workshop06: pick(['workshop-06-laser-cutting'], 'https://picsum.photos/id/1050/600/400'),
  workshop07: pick(['workshop-07-paper-binder'], 'https://picsum.photos/id/1062/600/400'),
  workshop08: pick(['workshop-08-stationery-press'], 'https://picsum.photos/id/1069/600/400'),
  workshop09: pick(['workshop-09-vinyl-cutter'], 'https://picsum.photos/id/1074/600/400'),
  workshop10: pick(['workshop-10-box-print'], 'https://picsum.photos/id/1080/600/400'),
  workshop11: pick(['workshop-11-card-finishing'], 'https://picsum.photos/id/1084/600/400'),
  workshop12: pick(['workshop-12-screen-printing'], 'https://picsum.photos/id/106/600/400'),

  // About, Navbar Promo, Contact & Testimonials
  aboutTeam: pick(['about-team'], 'https://picsum.photos/id/1068/800/800'),
  megaDropdownPromo: pick(['nav-featured-promo'], 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80'),
  contact01: pick(['contact-01-reception'], 'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?auto=format&fit=crop&q=80&w=1000'),
  contact02: pick(['contact-02-pressroom'], 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=1000'),
  contact03: pick(['contact-03-qc-desk'], 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?auto=format&fit=crop&q=80&w=1000'),
  avatar01: pick(['avatar-01'], 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'),
  avatar02: pick(['avatar-02'], 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'),
  avatar03: pick(['avatar-03'], 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200'),
  avatar04: pick(['avatar-04'], 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200'),
  avatar05: pick(['avatar-05'], 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'),

  // 5 Hero Background Videos (place .mp4 files inside frontend/public/videos/)
  heroVideos: {
    rigidBoxes: '/videos/hero-1-rigid-boxes.mp4',
    visitingCards: '/videos/hero-2-visiting-cards.mp4',
    brochures: '/videos/hero-3-brochures.mp4',
    invitations: '/videos/hero-4-invitations.mp4',
    stickers: '/videos/hero-5-stickers.mp4',
  },
}

export default assets