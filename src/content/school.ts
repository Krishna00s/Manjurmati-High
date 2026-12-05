export interface ReservedRoute {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly ready: boolean;
  readonly note: string;
}

export interface EditorialSectionSummary {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly surface: "paper" | "mist" | "lab-sage" | "ink";
}

export const SCHOOL_CONTENT = {
  institutionName: "Manjurmati High School",
  // Provisional opening words per 01-ART-DIRECTION.md; subject to editorial review.
  openingCopy: {
    welcomeLabel: "Welcome to",
    title: "Manjurmati High School",
    exploreCue: "Explore with us",
  },
  // Emblem omitted in Phase 01 pending verified institutional artwork.
  emblemAvailable: false,
  metaDescription: "Documentary portrait of Manjurmati High School.",
  heroPoster: {
    src: "/media/stills/entrance-gate.webp",
    width: 1920,
    height: 1080,
    alt: "Main cobalt blue and brass entrance gate of Manjurmati High School",
  },
  // Future routes reserved in metadata only; disabled until Phase 04/post-launch.
  reservedRoutes: [
    {
      id: "education",
      label: "A Manjurmati Education",
      href: "/education",
      ready: false,
      note: "Reserved for Phase 04",
    },
    {
      id: "heritage",
      label: "Our Heritage",
      href: "/heritage",
      ready: false,
      note: "Reserved for Phase 04",
    },
    {
      id: "school-life",
      label: "Life at Manjurmati",
      href: "/school-life",
      ready: false,
      note: "Reserved for Phase 04",
    },
    {
      id: "beyond-manjurmati",
      label: "Beyond Manjurmati",
      href: "/beyond-manjurmati",
      ready: false,
      note: "Reserved for Phase 04",
    },
    {
      id: "people",
      label: "The People",
      href: "/people",
      ready: false,
      note: "Reserved for Phase 04",
    },
    {
      id: "admissions",
      label: "Joining Manjurmati",
      href: "/admissions",
      ready: false,
      note: "Reserved for Phase 04",
    },
    {
      id: "contact",
      label: "Visit Us",
      href: "/contact",
      ready: false,
      note: "Reserved for Phase 04",
    },
    {
      id: "bal-vidyavesham",
      label: "Bal Vidyavesham",
      href: "/bal-vidyavesham",
      ready: false,
      note: "Reserved for post-launch development",
    },
  ] satisfies readonly ReservedRoute[],
  // Minimal Phase 01 arrival structure using verified chapter names only; no invented facts.
  arrivalChapters: [
    {
      id: "education",
      title: "A Manjurmati Education",
      summary: "Classrooms, practical study, and daily academic work.",
      surface: "mist",
    },
    {
      id: "discovery",
      title: "Learning through Discovery",
      summary: "Observation and hands-on inquiry in the school laboratory.",
      surface: "lab-sage",
    },
    {
      id: "school-life",
      title: "Life at Manjurmati",
      summary: "Morning assembly, courtyard movement, and shared campus life.",
      surface: "paper",
    },
  ] satisfies readonly EditorialSectionSummary[],
} as const;
