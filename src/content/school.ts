export interface EditorialImage {
  readonly src: string;
  readonly mobileSrc?: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

export interface NavChildItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly note?: string;
}

export interface NavCategory {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly description?: string;
  readonly stagedNote?: string;
  readonly children?: readonly NavChildItem[];
}

export interface AdmissionsPathway {
  readonly id: string;
  readonly title: string;
  readonly caption: string;
  readonly href: string;
  readonly actionLabel: string;
  readonly image: EditorialImage;
}

export interface DiscoveryCard {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly image: EditorialImage;
}

export interface InstitutionalStatementData {
  readonly quote: string;
  readonly attribution: string;
  readonly role: string;
  readonly portrait: EditorialImage;
}

export interface ExtraCurricularCard {
  readonly id: string;
  readonly title: string;
  readonly caption: string;
  readonly href: string;
  readonly image: EditorialImage;
}

export interface AlumniProfile {
  readonly id: string;
  readonly name: string;
  readonly cohort: string;
  readonly quote: string;
  readonly href: string;
  readonly portrait: EditorialImage;
}

export interface NewsItem {
  readonly id: string;
  readonly dateLabel: string;
  readonly title: string;
  readonly href: string;
  readonly image?: EditorialImage;
}

export interface FooterColumn {
  readonly id: string;
  readonly heading: string;
  readonly items: readonly {
    readonly label: string;
    readonly href?: string;
    readonly muted?: boolean;
  }[];
}

export const SCHOOL_CONTENT = {
  institutionName: "Manjurmati High School",
  institutionWordmarkLines: ["Manjurmati", "High School"] as const,
  establishedLabel: "Since 1971",
  locationLabel: "Mahadev Ashram, Lohardaga",
  // Replaceable flag preserved from existing codebase; no invented crest drawn.
  emblemAvailable: false,
  metaDescription:
    "Manjurmati High School at Mahadev Ashram, Lohardaga. Established on 17 January 1971.",

  // Preserve exact existing poster image path verified by build-pages.mjs
  heroPoster: {
    src: "/media/stills/entrance-gate.webp",
    mobileSrc: "/media/editorial/hero-gate-960.webp",
    width: 1920,
    height: 1080,
    alt: "Main cobalt blue and brass entrance gate of Manjurmati High School at Mahadev Ashram, Lohardaga",
  },

  heroCopy: {
    lineOne: "WHERE WE BECOME",
    lineTwo: "WHO WE ARE",
    subline: "SINCE 1971",
  },

  // Backward-compatible property preserved for untouched CinematicLoader component
  openingCopy: {
    welcomeLabel: "Est. 17.01.1971 · Mahadev Ashram",
    title: "Manjurmati High School",
    exploreCue: "Since 1971",
  },

  introduction: {
    statement:
      "Manjurmati High School was established on 17 January 1971 at Mahadev Ashram, Lohardaga.",
  },

  navigationCategories: [
    {
      id: "home",
      label: "Home",
      href: "#entrance",
    },
    {
      id: "about",
      label: "About Manjurmati",
      href: "#introduction",
      description:
        "Institutional background and Mahadev Ashram overview.",
      children: [
        {
          id: "about-overview",
          label: "Institutional Overview",
          href: "#introduction",
        },
        {
          id: "about-campus",
          label: "Campus Surroundings",
          href: "#school-life",
        },
      ],
    },
    {
      id: "history",
      label: "History",
      href: "#introduction",
      description: "Established 17 January 1971 at Mahadev Ashram, Lohardaga.",
      children: [
        {
          id: "history-founding",
          label: "Founded 17.01.1971",
          href: "#introduction",
        },
        {
          id: "history-heritage-stage",
          label: "Full Heritage Chronicle (Run 2)",
          href: "#footer-contact",
          note: "Dedicated page staged for Run 2",
        },
      ],
    },
    {
      id: "admissions",
      label: "Admissions",
      href: "#admissions",
      description:
        "Information, campus visits, and office enquiries.",
      children: [
        {
          id: "adm-info",
          label: "Admissions Information",
          href: "#admissions",
        },
        {
          id: "adm-visit",
          label: "Visiting the School",
          href: "#footer-contact",
        },
        {
          id: "adm-enquiries",
          label: "Admissions Enquiries",
          href: "#footer-contact",
        },
      ],
    },
    {
      id: "education",
      label: "Education",
      href: "#education",
      description:
        "Academic work across classrooms and the Atal Tinkering Lab.",
      children: [
        {
          id: "edu-overview",
          label: "A Manjurmati Education",
          href: "#education",
        },
        {
          id: "edu-discovery",
          label: "Learning through Discovery",
          href: "#discovery",
        },
      ],
    },
    {
      id: "school-life",
      label: "School Life",
      href: "#school-life",
      description: "Daily campus life at Mahadev Ashram.",
    },
    {
      id: "extra-curricular",
      label: "Extra-curricular",
      href: "#discovery",
      description: "Practical models, observation, and student activities.",
      stagedNote: "Dedicated extra-curricular showcase awaits verified Run 2 programmes",
    },
    {
      id: "contact",
      label: "Contact",
      href: "#footer-contact",
      description: "Mahadev Ashram, Lohardaga address and institutional records.",
    },
    {
      id: "bal-vidyavesham",
      label: "Bal Vidyavesham",
      href: "#footer-contact",
      stagedNote: "Reserved section pending institutional scope in Run 2",
    },
  ] satisfies readonly NavCategory[],

  admissions: {
    heading: "Admissions",
    pathways: [
      {
        id: "admissions-information",
        title: "Admissions Information",
        caption:
          "Enrolment details, class eligibility, and admission schedules are provided directly by the school office.",
        href: "#footer-contact",
        actionLabel: "Admissions details",
        image: {
          src: "/media/editorial/admissions-information.webp",
          width: 800,
          height: 800,
          alt: "Open blue and brass entrance gates of Manjurmati High School looking onto the central campus",
        },
      },
      {
        id: "visiting-the-school",
        title: "Visiting the School",
        caption:
          "Families wishing to see the campus at Mahadev Ashram, Lohardaga may arrange an in-person visit.",
        href: "#footer-contact",
        actionLabel: "Visit guidance",
        image: {
          src: "/media/editorial/admissions-visit.webp",
          width: 800,
          height: 800,
          alt: "Walkway between the two-storey classroom wings toward the courtyard shrine portico",
        },
      },
      {
        id: "admissions-enquiries",
        title: "Admissions Enquiries",
        caption:
          "Questions regarding required records and transfer certificates are answered through school administration.",
        href: "#footer-contact",
        actionLabel: "Contact school office",
        image: {
          src: "/media/editorial/admissions-enquiries.webp",
          width: 800,
          height: 800,
          alt: "Academic corridor with cobalt pillars along the ground-floor classroom wing",
        },
      },
    ] satisfies readonly AdmissionsPathway[],
  },

  educationFeature: {
    heading: "A MANJURMATI EDUCATION",
    subheading: "Classrooms, laboratory study, and daily academic work",
    paragraphs: [
      "Teaching at Manjurmati High School takes place across two-storey classroom wings framing the courtyard at Mahadev Ashram in Lohardaga.",
      "Alongside regular lessons leading toward annual secondary board examinations, students have access to the campus Atal Tinkering Lab established under the NITI Aayog Atal Innovation Mission.",
      "Inside the laboratory and science rooms, students examine astronomical instruments, geometric solids, working irrigation prototypes, and programmable robotics apparatus.",
    ],
    ctaLabel: "Learning through Discovery",
    ctaHref: "#discovery",
    images: {
      topLeft: {
        src: "/media/editorial/education-top-left.webp",
        width: 720,
        height: 540,
        alt: "Classroom laboratory benches displaying the astronomical telescope and wooden geometric models",
      },
      topMid: {
        src: "/media/editorial/education-top-mid.webp",
        width: 640,
        height: 640,
        alt: "Student-built Water Irrigation System soil tray and model bridge in the Atal Tinkering Lab",
      },
      mainSquare: {
        src: "/media/editorial/education-main.webp",
        width: 1080,
        height: 1080,
        alt: "Interior of the science and Atal Tinkering laboratory with blue curtains, wall diagrams, and apparatus tables",
      },
    },
  },

  // Band 4 gated cleanly: kept null until authentic Principal quote + portrait are provided by owner
  institutionalStatement: null as InstitutionalStatementData | null,

  schoolLifeFeature: {
    heading: "LIFE AT MANJURMATI",
    paragraphs: [
      "Founded on 17 January 1971, Manjurmati High School serves co-educational day scholars travelling in from Lohardaga and nearby settlements.",
      "Mornings gather students into the central courtyard between the academic blocks before lessons disperse into upstairs balconies, ground-floor verandas, and science rooms.",
      "Dedicated student activities and campus records will expand across full institutional pages in the next stage once faculty notices and permissions are finalised.",
    ],
    links: [
      { label: "Admissions & Visits", href: "#admissions" },
      { label: "Location & Contact", href: "#footer-contact" },
    ],
    image: {
      src: "/media/editorial/life-campus.webp",
      width: 960,
      height: 960,
      alt: "Students bicycles parked in rows beneath campus trees along the courtyard wall of Manjurmati High School",
    },
  },

  discoveryCarousel: {
    heading: "Learning through Discovery",
    cards: [
      {
        id: "atl-plaque",
        title: "Atal Tinkering Lab",
        subtitle: "AIM · NITI Aayog",
        image: {
          src: "/media/editorial/discovery-atl-plaque.webp",
          width: 720,
          height: 1080,
          alt: "Official Atal Tinkering Labs AIM NITI Aayog plaque reading Atal Manjurmati High School, Mahadev Ashram, Lohardaga",
        },
      },
      {
        id: "robotics",
        title: "Robotics",
        subtitle: "Arduino & Servo Systems",
        image: {
          src: "/media/editorial/discovery-robotics.webp",
          width: 720,
          height: 1080,
          alt: "Articulated robotic arm and wheeled Arduino sensor vehicle on the Atal Tinkering Lab workbench",
        },
      },
      {
        id: "irrigation",
        title: "Irrigation Models",
        subtitle: "Applied Prototyping",
        image: {
          src: "/media/editorial/discovery-irrigation.webp",
          width: 720,
          height: 1080,
          alt: "Hand-labeled Water Irrigation System model soil tray built for student demonstration",
        },
      },
      {
        id: "astronomy",
        title: "Astronomy",
        subtitle: "Refracting Telescope",
        image: {
          src: "/media/editorial/discovery-astronomy.webp",
          width: 720,
          height: 1080,
          alt: "Tripod-mounted astronomical telescope prepared for observation inside the school science room",
        },
      },
      {
        id: "geometry",
        title: "Geometric Models",
        subtitle: "Wooden Solid Forms",
        image: {
          src: "/media/editorial/discovery-geometry.webp",
          width: 720,
          height: 1080,
          alt: "Set of wooden geometric cones, spheres, prisms, and polyhedra arranged for mathematics study",
        },
      },
      {
        id: "science-room",
        title: "Science Classrooms",
        subtitle: "Charts & Apparatus",
        image: {
          src: "/media/editorial/discovery-science-room.webp",
          width: 720,
          height: 1080,
          alt: "Classroom interior displaying anatomy and earth science charts above apparatus tables",
        },
      },
    ] satisfies readonly DiscoveryCard[],
  },

  // Bands 7, 8, 9 strictly gated off in Run 1 until owner provides verified activities, portraits, and notices
  extraCurricular: {
    heading: "Extra-curricular",
    items: [] as readonly ExtraCurricularCard[],
  },

  alumniVoices: {
    heading: "Where Our Students Lead",
    items: [] as readonly AlumniProfile[],
  },

  latestNews: {
    heading: "Latest News",
    items: [] as readonly NewsItem[],
  },

  footer: {
    topLinks: [
      { label: "Admissions", href: "#admissions" },
      { label: "Visit Manjurmati", href: "#footer-contact" },
    ],
    tonalMotif: "MANJURMATI HIGH SCHOOL · SINCE 1971",
    columns: [
      {
        id: "contact",
        heading: "Contact",
        items: [
          { label: "Manjurmati High School" },
          { label: "Mahadev Ashram, Lohardaga" },
          { label: "Jharkhand, India" },
          { label: "Office Phone & Email: Pending verification", muted: true },
        ],
      },
      {
        id: "academics",
        heading: "Academics",
        items: [
          { label: "A Manjurmati Education", href: "#education" },
          { label: "Learning through Discovery", href: "#discovery" },
          { label: "Atal Tinkering Lab (AIM)", href: "#discovery" },
          { label: "Admissions Pathways", href: "#admissions" },
        ],
      },
      {
        id: "campus",
        heading: "School",
        items: [
          { label: "Established 17 January 1971", href: "#introduction" },
          { label: "Life at Manjurmati", href: "#school-life" },
          { label: "Extra-curricular (Staged)", muted: true },
          { label: "Bal Vidyavesham (Reserved)", muted: true },
        ],
      },
      {
        id: "record",
        heading: "School Record",
        items: [
          { label: "Permanent Recognition Signage" },
          { label: "Dedicated Routes: Scheduled Run 2", muted: true },
          { label: "Photo Clearance: Verified Campus Stills", muted: true },
        ],
      },
    ] as readonly FooterColumn[],
    copyrightLine:
      "© Manjurmati High School · Mahadev Ashram, Lohardaga · Est. 17.01.1971",
  },
} as const;
