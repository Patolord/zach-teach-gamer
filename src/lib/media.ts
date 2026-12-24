/** Media assets hosted on the ImageKit CDN. */
const SITE = "https://ik.imagekit.io/TeacherGamer/Site/";

export const MEDIA = {
  poster: { landingFrame: `${SITE}/poster-frame.webp` },
  backgrounds: {
    hero: `${SITE}/hero-section-bg.webp`,
    calendar: `${SITE}/calendar-section-bg.webp`,
    contact: `${SITE}/contact-section-bg.webp`,
    courses: `${SITE}/courses-section-bg.webp`,
    research: `${SITE}/research-section-bg.webp`,
    substack: `${SITE}/substack-section-bg.webp`,
    testimonials: `${SITE}/testimonial-section-bg.webp`,
  },
  assets: {
    bookCover: `${SITE}/book-cover.webp`,
    magicCardBg: `${SITE}/magic-card-bg.webp`,
    magicCardBgAlt: `${SITE}/magic-card-bg-alt.webp`,
    bookCover1: `${SITE}/book-cover.webp`,
    bookCover2: `${SITE}/book-cover2.webp`,
    bookCover3: `${SITE}/book-cover3.webp`,
    bookCover4: `${SITE}/book-cover4.webp`,
  },
  testimonials: {
    testimonial1: `${SITE}/testimonial-1.jpg`,
    testimonial2: `${SITE}/testimonial-2.webp`,
    testimonial3: `${SITE}/testimonial-3.webp`,
  },
  hero: { image: `${SITE}/hero-img` },
  about: {
    zachProfile: `${SITE}/zach-profile.webp`,
    classroomRpg: `${SITE}/classroom-rpg.webp`,
  },
} as const;
