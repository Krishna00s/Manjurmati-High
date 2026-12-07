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
}

export interface NavCategory {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly description?: string;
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
  }[];
}

export interface RelatedPageDestination {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly href: string;
  readonly image: EditorialImage;
}

export const SCHOOL_CONTENT = {
  institutionName: "Manjurmati High School",
  establishedLabel: "Since 1971",
  locationLabel: "Mahadev Ashram, Lohardaga",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=Manjurmati+High+School+Mahadev+Ashram+Lohardaga+Jharkhand",
  emblemAvailable: false,
  metaDescription:
    "Manjurmati High School at Mahadev Ashram, Lohardaga. Established on 17 January 1971.",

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
      href: "/",
    },
    {
      id: "about",
      label: "About Manjurmati",
      href: "/heritage",
      description:
        "Institutional founding, campus architecture, and school setting.",
      children: [
        {
          id: "about-history",
          label: "History",
          href: "/heritage",
        },
        {
          id: "about-campus",
          label: "Life at Manjurmati",
          href: "/campus-life",
        },
      ],
    },
    {
      id: "history",
      label: "History",
      href: "/heritage",
      description: "Established on 17 January 1971 at Mahadev Ashram, Lohardaga.",
      children: [
        {
          id: "history-page",
          label: "Our History",
          href: "/heritage",
        },
        {
          id: "history-contact",
          label: "Location & Visits",
          href: "/contact",
        },
      ],
    },
    {
      id: "admissions",
      label: "Admissions",
      href: "/admissions",
      description:
        "Admissions information, school visits, and administration enquiries.",
      children: [
        {
          id: "adm-overview",
          label: "Admissions Overview",
          href: "/admissions",
        },
        {
          id: "adm-visits",
          label: "Visiting the School",
          href: "/admissions#office-guidance",
        },
        {
          id: "adm-contact",
          label: "Admissions Enquiries",
          href: "/contact",
        },
      ],
    },
    {
      id: "education",
      label: "Education",
      href: "/education",
      description:
        "Classrooms, laboratory spaces, and the Atal Tinkering Lab.",
      children: [
        {
          id: "edu-page",
          label: "A Manjurmati Education",
          href: "/education",
        },
        {
          id: "edu-atl",
          label: "Atal Tinkering Lab",
          href: "/education#atal-tinkering-lab",
        },
        {
          id: "edu-discovery",
          label: "Practical Discovery",
          href: "/education#discovery-archive",
        },
      ],
    },
    {
      id: "school-life",
      label: "Life at Manjurmati",
      href: "/campus-life",
      description: "Courtyards, verandas, classrooms, and shared campus life.",
    },
    {
      id: "contact",
      label: "Contact & Visits",
      href: "/contact",
      description: "Mahadev Ashram, Lohardaga location and enquiries.",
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
        href: "/admissions",
        actionLabel: "Open Admissions",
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
        href: "/admissions#office-guidance",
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
        href: "/contact",
        actionLabel: "Contact & Visits",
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
    ctaLabel: "A Manjurmati Education",
    ctaHref: "/education",
    images: {
      topLeft: {
        src: "/media/editorial/feature-window-43.webp",
        width: 720,
        height: 540,
        alt: "Wrought-iron classroom window grille opening toward campus foliage and boundary courtyard",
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
      "Manjurmati High School serves co-educational day scholars travelling in daily from Lohardaga and nearby settlements.",
      "Mornings gather students into the central courtyard between the academic blocks before lessons move into upstairs balconies, ground-floor verandas, and science rooms.",
    ],
    links: [
      { label: "Life at Manjurmati", href: "/campus-life" },
      { label: "Admissions", href: "/admissions" },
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

  // Content-gated collections kept empty until verified owner content arrives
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

  // Internal pages metadata, banners & authentic non-fabricated copy
  pages: {
    heritage: {
      title: "History",
      metaDescription:
        "History and campus setting of Manjurmati High School, established on 17 January 1971 at Mahadev Ashram, Lohardaga.",
      eyebrow: "Welcome",
      heroHeading: "History",
      heroBanner: {
        src: "/media/editorial/banner-heritage.webp",
        width: 1600,
        height: 800,
        alt: "Central stone courtyard walkway flanked by two-storey academic wings toward the courtyard shrine portico at Manjurmati High School",
      },
      introStatement:
        "Manjurmati High School was established on 17 January 1971 at Mahadev Ashram, Lohardaga.",
      identityFeature: {
        heading: "Establishment and Institutional Identity",
        subheading: "Mahadev Ashram, Lohardaga",
        paragraphs: [
          "At the main iron entrance gate, the bilingual signboard records the founding date of 17 January 1971 together with permanent recognition for Manjurmati High School.",
          "The campus stands at Mahadev Ashram in Lohardaga, where two-storey academic blocks frame an open central courtyard and shaded verandas.",
        ],
        image: {
          src: "/media/editorial/feature-shrine-11.webp",
          width: 960,
          height: 960,
          alt: "Courtyard walkway between Manjurmati High School classroom blocks looking toward the courtyard portico",
        },
      },
      architectureFeature: {
        heading: "The Campus Setting",
        subheading: "Two-storey academic blocks around a central courtyard",
        paragraphs: [
          "Painted in cobalt blue, white, and sage plaster, the ground-floor pillars, iron window grilles, and upstairs balconies organize classrooms around shared light and air.",
          "Further verified historical documents and archival photographs will be incorporated directly into this record as family and school archives are assembled.",
        ],
        images: {
          topLeft: {
            src: "/media/editorial/campus-terrace-43.webp",
            width: 720,
            height: 540,
            alt: "Upper terrace balcony overlooking the two-storey classroom wing and campus palm trees",
          },
          topMid: {
            src: "/media/editorial/feature-window-43.webp",
            width: 720,
            height: 540,
            alt: "Wrought-iron window grille framing the green school grounds",
          },
          mainSquare: {
            src: "/media/editorial/admissions-information.webp",
            width: 800,
            height: 800,
            alt: "Cobalt and brass entrance gates opening from Mahadev Ashram into the school courtyard",
          },
        },
      },
    },

    education: {
      title: "A Manjurmati Education",
      metaDescription:
        "Classroom instruction and hands-on learning inside the Atal Tinkering Lab at Manjurmati High School, Lohardaga.",
      eyebrow: "Academics",
      heroHeading: "A Manjurmati Education",
      heroBanner: {
        src: "/media/editorial/banner-education.webp",
        width: 1600,
        height: 800,
        alt: "Interior of the science and Atal Tinkering Lab room with blue curtains, wall charts, and instrument benches",
      },
      introStatement:
        "Everyday classroom lessons sit alongside practical observation and model building in the school science rooms and Atal Tinkering Lab.",
      classroomFeature: {
        heading: "Classroom Environment",
        subheading: "Study rooms across two floors",
        paragraphs: [
          "Academic rooms open off the verandas and upstairs walkways overlooking the central courtyard.",
          "Wall diagrams covering human anatomy, earth sciences, and general inquiry anchor visual explanation alongside regular desk study.",
        ],
        image: {
          src: "/media/editorial/education-main.webp",
          width: 1080,
          height: 1080,
          alt: "Classroom laboratory space with educational wall posters, refracting telescope, and apparatus tables",
        },
      },
      atlFeature: {
        heading: "Atal Tinkering Lab",
        subheading: "Atal Innovation Mission · NITI Aayog",
        paragraphs: [
          "Manjurmati High School houses a designated Atal Tinkering Lab recorded on the exterior AIM and NITI Aayog plaque at Mahadev Ashram.",
          "Inside the laboratory, workbenches carry articulated robotics arms, wheeled Arduino ultrasonic prototypes, student water irrigation models, astronomical optics, and wooden geometric solids.",
        ],
        images: {
          topLeft: {
            src: "/media/editorial/education-top-left.webp",
            width: 720,
            height: 540,
            alt: "Laboratory benches displaying the astronomical telescope and wooden 3D geometric models",
          },
          topMid: {
            src: "/media/editorial/feature-plaque-11.webp",
            width: 800,
            height: 800,
            alt: "Black stone Atal Tinkering Labs AIM NITI Aayog plaque mounted at Manjurmati High School",
          },
          mainSquare: {
            src: "/media/editorial/feature-robotics-11.webp",
            width: 960,
            height: 960,
            alt: "Articulated robotics arm and Arduino rover assembled on the blue workbench",
          },
        },
      },
      instrumentsFeature: {
        heading: "Practical Inquiry",
        paragraphs: [
          "Working physical apparatus gives pupils direct contact with measurement, mechanical assembly, spatial geometry, and field observation.",
        ],
        image: {
          src: "/media/editorial/feature-astronomy-11.webp",
          width: 800,
          height: 800,
          alt: "Tripod-mounted astronomical telescope alongside classroom measurement cases",
        },
      },
    },

    campusLife: {
      title: "Life at Manjurmati",
      metaDescription:
        "Daily campus life, courtyards, verandas, and shared school spaces at Manjurmati High School, Mahadev Ashram, Lohardaga.",
      eyebrow: "School Life",
      heroHeading: "Life at Manjurmati",
      heroBanner: {
        src: "/media/editorial/banner-campus-life.webp",
        width: 1600,
        height: 800,
        alt: "Upper terrace walkway looking across the cobalt-and-white two-storey academic block and coconut palms",
      },
      introStatement:
        "Daily school life moves through shaded verandas, open courtyards, and active classrooms across Mahadev Ashram.",
      communityFeature: {
        heading: "Courtyard and Daily Arrival",
        subheading: "Co-educational day school in Lohardaga",
        paragraphs: [
          "Students arrive on foot and by bicycle each morning, parking neatly along the courtyard trees before lessons begin.",
          "The central open court between the main academic wings forms the shared point of gathering before pupils scatter across classrooms and laboratory rooms.",
        ],
        image: {
          src: "/media/editorial/life-campus.webp",
          width: 960,
          height: 960,
          alt: "Rows of student bicycles parked beneath campus trees beside the courtyard wall",
        },
      },
      groundsFeature: {
        heading: "Verandas, Balconies and Grounds",
        subheading: "Architectural shelter from bright sun and monsoon rain",
        paragraphs: [
          "Covered ground-floor walkways and wide upper-storey railings link both wings of the school across every season.",
          "Coconut palms, broad courtyard shade trees, and quiet stone pathways sit directly inside the boundary walls behind the blue iron entrance gates.",
        ],
        images: {
          topLeft: {
            src: "/media/editorial/campus-terrace-43.webp",
            width: 720,
            height: 540,
            alt: "Upstairs balcony wing overlooking campus trees and roofed hall",
          },
          topMid: {
            src: "/media/editorial/admissions-enquiries.webp",
            width: 800,
            height: 800,
            alt: "Shaded ground-floor veranda corridor framed by cobalt pillars",
          },
          mainSquare: {
            src: "/media/editorial/feature-terrace-11.webp",
            width: 960,
            height: 960,
            alt: "Upper balcony terrace looking across the two-storey classroom building",
          },
        },
      },
    },

    admissions: {
      title: "Admissions",
      metaDescription:
        "Admissions guidance, campus visits, and administration enquiries for Manjurmati High School, Mahadev Ashram, Lohardaga.",
      eyebrow: "Joining the School",
      heroHeading: "Admissions",
      heroBanner: {
        src: "/media/editorial/banner-admissions.webp",
        width: 1600,
        height: 800,
        alt: "Wide-open cobalt blue main iron gates opening from Mahadev Ashram into the school courtyard",
      },
      introStatement:
        "Parents and guardians considering Manjurmati High School may obtain current admissions guidance directly from the school office at Mahadev Ashram.",
      officeGuidance: {
        heading: "Office Guidance and Enquiries",
        paragraphs: [
          "Verified details on available class vacancies, entry assessments, required transfer records, and annual admissions windows are confirmed directly by school administration during campus visits.",
          "Families are invited to visit Mahadev Ashram in person to speak with the school office and see the campus buildings.",
        ],
      },
    },

    contact: {
      title: "Contact & Visits",
      metaDescription:
        "Campus address, location directions, and enquiry guidance for Manjurmati High School, Mahadev Ashram, Lohardaga.",
      eyebrow: "General Enquiries",
      heroHeading: "Contact & Visits",
      heroBanner: {
        src: "/media/editorial/banner-contact.webp",
        width: 1600,
        height: 800,
        alt: "Ground-floor cobalt-pillared academic veranda corridor leading toward the main doorway",
      },
      introStatement:
        "Manjurmati High School is located at Mahadev Ashram in Lohardaga, Jharkhand.",
      records: [
        {
          id: "address",
          label: "Postal Address",
          value: "Manjurmati High School, Mahadev Ashram, Lohardaga, Jharkhand, India",
        },
        {
          id: "location",
          label: "Directions & Map",
          value: "Mahadev Ashram, Lohardaga",
          href: "https://www.google.com/maps/search/?api=1&query=Manjurmati+High+School+Mahadev+Ashram+Lohardaga+Jharkhand",
          actionText: "View location on Google Maps",
        },
        {
          id: "enquiries",
          label: "School Office & Visits",
          value:
            "In-person enquiries regarding admissions and school administration take place directly at the campus.",
        },
      ],
    },
  },

  relatedDestinations: {
    heritage: {
      id: "heritage",
      eyebrow: "Welcome",
      title: "History",
      href: "/heritage",
      image: {
        src: "/media/editorial/feature-shrine-11.webp",
        width: 960,
        height: 960,
        alt: "Central campus walkway between classroom wings at Mahadev Ashram",
      },
    },
    education: {
      id: "education",
      eyebrow: "Academics",
      title: "A Manjurmati Education",
      href: "/education",
      image: {
        src: "/media/editorial/education-main.webp",
        width: 1080,
        height: 1080,
        alt: "Science and Atal Tinkering laboratory interior",
      },
    },
    campusLife: {
      id: "campus-life",
      eyebrow: "School Life",
      title: "Life at Manjurmati",
      href: "/campus-life",
      image: {
        src: "/media/editorial/life-campus.webp",
        width: 960,
        height: 960,
        alt: "Student bicycles arranged in the shaded courtyard of Manjurmati High School",
      },
    },
    admissions: {
      id: "admissions",
      eyebrow: "Joining",
      title: "Admissions",
      href: "/admissions",
      image: {
        src: "/media/editorial/admissions-information.webp",
        width: 800,
        height: 800,
        alt: "Open entrance gates looking into the campus",
      },
    },
    contact: {
      id: "contact",
      eyebrow: "Visits",
      title: "Contact & Visits",
      href: "/contact",
      image: {
        src: "/media/editorial/admissions-enquiries.webp",
        width: 800,
        height: 800,
        alt: "Academic veranda corridor along the classroom block",
      },
    },
  } satisfies Record<string, RelatedPageDestination>,

  footer: {
    topLinks: [
      { label: "Admissions", href: "/admissions" },
      { label: "Visit Manjurmati", href: "/contact" },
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
          { label: "Contact & Visits", href: "/contact" },
        ],
      },
      {
        id: "academics",
        heading: "Education",
        items: [
          { label: "A Manjurmati Education", href: "/education" },
          { label: "Atal Tinkering Lab", href: "/education#atal-tinkering-lab" },
          { label: "Practical Discovery", href: "/#discovery" },
        ],
      },
      {
        id: "school",
        heading: "School",
        items: [
          { label: "Home", href: "/" },
          { label: "History", href: "/heritage" },
          { label: "Life at Manjurmati", href: "/campus-life" },
          { label: "Admissions", href: "/admissions" },
        ],
      },
      {
        id: "heritage",
        heading: "Location",
        items: [
          { label: "Established 17 January 1971", href: "/heritage" },
          { label: "Visiting the School", href: "/admissions#office-guidance" },
          { label: "Map & Directions", href: "/contact#location-records" },
        ],
      },
    ] as readonly FooterColumn[],
    copyrightLine:
      "© Manjurmati High School · Mahadev Ashram, Lohardaga · Est. 17.01.1971",
  },
} as const;
