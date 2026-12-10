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
  readonly subtitle?: string;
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
  readonly heading?: string;
  readonly quote?: string;
  readonly attribution?: string;
  readonly role: string;
  readonly portrait: EditorialImage;
  readonly aspectClass?: string;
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
  readonly designation: string;
  readonly story: string;
  readonly batchYear?: string;
  readonly quote?: string;
  readonly href?: string;
  readonly portrait?: EditorialImage;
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
  emblemAvailable: true,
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
    lineOne: "LEARN",
    lineTwo: "TO RISE",
    subline: "SINCE 1971",
  },

  // Backward-compatible property preserved for untouched CinematicLoader component
  openingCopy: {
    welcomeLabel: "Est. 17.01.1971 · Mahadev Ashram",
    title: "Manjurmati High School",
    exploreCue: "Since 1971",
  },

  introduction: {
    paragraphs: [
      "Welcome to Manjurmati High School. Since 1971, an enduring seat of learning in Lohardaga.",
      "From English-medium foundational education at Bal Vidyavesham to learning in Hindi and English at Manjurmati, we nurture young minds from Nursery to Class X.",
      "Discipline in conduct. Integrity in character. Fortitude in adversity.",
    ],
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
          id: "edu-balvid",
          label: "Bal Vidyavesham (Nursery – Class V)",
          href: "/bal-vidyavesham",
        },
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
      id: "bal-vidyavesham",
      label: "Bal Vidyavesham",
      href: "/bal-vidyavesham",
      description:
        "Junior section of Manjurmati High School (Nursery to Class V).",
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

  joiningPathways: {
    heading: "Joining Manjurmati",
    cards: [
      {
        id: "bal-vidyavesham",
        title: "Bal Vidyavesham",
        subtitle: "Nursery – Class V",
        caption:
          "Our English-medium primary school, where children begin their education and prepare for the years ahead.",
        href: "/bal-vidyavesham",
        actionLabel: "Explore Bal Vidyavesham",
        image: {
          src: "/media/editorial/balvid-card.webp",
          width: 437,
          height: 437,
          alt: "Blooming coral blossoms beside the shaded ground-floor veranda corridor at Bal Vidyavesham",
        },
      },
      {
        id: "manjurmati-high-school",
        title: "Manjurmati High School",
        subtitle: "Classes VI – X",
        caption:
          "We educate boys and girls in Hindi and English, placing equal importance on academic learning, discipline and character.",
        href: "/education",
        actionLabel: "Explore A Manjurmati Education",
        image: {
          src: "/media/editorial/admissions-visit.webp",
          width: 800,
          height: 800,
          alt: "Walkway between the two-storey classroom wings of Manjurmati High School looking toward the courtyard portico",
        },
      },
      {
        id: "admissions",
        title: "Admissions",
        caption:
          "Information for families wishing to join the school, including admission requirements, school visits and enrolment.",
        href: "/admissions",
        actionLabel: "Open Admissions",
        image: {
          src: "/media/editorial/admissions-information.webp",
          width: 800,
          height: 800,
          alt: "Open cobalt blue and brass entrance gates of Manjurmati High School looking into the main courtyard",
        },
      },
    ] satisfies readonly AdmissionsPathway[],
  },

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
    subheading: "Classrooms and Atal Tinkering Lab study",
    paragraphs: [
      "Daily teaching spans the classroom wings and the campus Atal Tinkering Lab established under NITI Aayog's Atal Innovation Mission.",
      "Inside the laboratory, students work directly with robotics kits, irrigation models, geometric solids, and an astronomical telescope.",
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

  // Final supplied portrait assigned exclusively to Principal, Manjurmati High School (quote kept gated until supplied)
  institutionalStatement: {
    heading: "From the Principal",
    role: "Principal, Manjurmati High School",
    aspectClass: "aspect-[16/10]",
    portrait: {
      src: "/media/editorial/mmhs-principal.webp",
      width: 920,
      height: 576,
      alt: "Principal of Manjurmati High School seated at her office desk in front of wooden library bookcases and institutional awards",
    },
  } satisfies InstitutionalStatementData,

  schoolLifeFeature: {
    heading: "LIFE AT MANJURMATI",
    paragraphs: [
      "Manjurmati High School serves co-educational day scholars arriving daily from across Lohardaga and neighbouring settlements.",
      "Morning courtyard gatherings open each school day before lessons move into shaded ground-floor verandas, upstairs rooms, and science workbenches.",
    ],
    links: [
      { label: "Life at Manjurmati", href: "/campus-life" },
      { label: "Admissions", href: "/admissions" },
    ],
    image: {
      src: "/media/editorial/life-campus.webp",
      width: 960,
      height: 960,
      alt: "Elevated upper-floor view of Manjurmati High School students gathered in ordered rows in the central courtyard for morning prayer",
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
    heading: "Where Learn to Rise Leads",
    items: [
      {
        id: "sumit-rai",
        name: "Sumit Rai",
        designation: "Former Student",
        story:
          "Sumit was known at Manjurmati for his hard work and determination. An example to many of the students who followed him, he continues to pursue his ambitions while making a living of his own.",
      },
      {
        id: "krishna-kumar-gupta",
        name: "Krishna Kumar Gupta",
        designation: "Computer Science Student · Founder, Zenova Enterprises",
        story:
          "Once known more for his mischief than his studies, Krishna turned things around and secured third position with 90.8%. Today, alongside his B.Tech in Computer Science, he is finding his own way through entrepreneurship.",
      },
      {
        id: "akansha-kumari",
        name: "Akansha Kumari",
        designation: "Teacher · Bal Vidyavesham",
        story:
          "Having spent her own school years at Manjurmati, Akansha returned as a teacher at Bal Vidyavesham. Today, she helps another generation of children begin their school years at the institution she once called her own.",
      },
      {
        id: "vishnu-kumar-gupta",
        name: "Vishnu Kumar Gupta",
        designation: "Former Student & Aspiring Entrepreneur",
        story:
          "For Vishnu, life after Manjurmati has been a time of exploration. He is discovering his interests, experimenting with entrepreneurship and finding his own direction in life.",
      },
    ] as readonly AlumniProfile[],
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
        "History of Manjurmati High School, established on 17 January 1971 at Mahadev Ashram, Lohardaga.",
      eyebrow: "Welcome",
      heroHeading: "History",
      heroBanner: {
        src: "/media/editorial/banner-heritage.webp",
        width: 1600,
        height: 800,
        alt: "Central courtyard walkway flanked by two-storey academic wings at Manjurmati High School",
      },
      introStatement:
        "Manjurmati High School was established on 17 January 1971 at Mahadev Ashram, Lohardaga.",
      identityFeature: {
        heading: "Since 1971",
        subheading: undefined as string | undefined,
        paragraphs: [
          "The gatehouse signboard records permanent institutional recognition and the school's founding year.",
          "Further historical records and archival family photographs will be published here as school documentation is assembled.",
        ],
        image: {
          src: "/media/editorial/feature-shrine-11.webp",
          width: 960,
          height: 960,
          alt: "Courtyard walkway between Manjurmati High School wings looking toward the campus portico",
        },
      },
      architectureFeature: {
        heading: "Campus Grounds",
        subheading: undefined as string | undefined,
        paragraphs: [
          "Academic blocks surround an open courtyard connected by covered walkways and first-floor balconies.",
        ],
        images: {
          topLeft: {
            src: "/media/editorial/campus-terrace-43.webp",
            width: 720,
            height: 540,
            alt: "Upper terrace balcony overlooking the classroom wing and campus palm trees",
          },
          topMid: {
            src: "/media/editorial/feature-window-43.webp",
            width: 720,
            height: 540,
            alt: "Classroom wrought-iron grille looking out toward the courtyard trees",
          },
          mainSquare: {
            src: "/media/editorial/admissions-information.webp",
            width: 800,
            height: 800,
            alt: "Cobalt blue and brass entrance gates opening into the school grounds",
          },
        },
      },
    },

    education: {
      title: "A Manjurmati Education",
      metaDescription:
        "Classrooms and Atal Tinkering Lab work at Manjurmati High School, Lohardaga.",
      eyebrow: "Academics",
      heroHeading: "A Manjurmati Education",
      heroBanner: {
        src: "/media/editorial/banner-education.webp",
        width: 1600,
        height: 800,
        alt: "Interior of the science and Atal Tinkering Lab room with blue curtains and wall charts",
      },
      introStatement:
        "Classroom instruction is paired with practical observation and model building in the Atal Tinkering Lab.",
      classroomFeature: {
        heading: "Classrooms",
        subheading: undefined as string | undefined,
        paragraphs: [
          "Subject wall diagrams and demonstration desks accompany regular classroom instruction across the academic wings.",
        ],
        image: {
          src: "/media/editorial/feature-charts-11.webp",
          width: 960,
          height: 960,
          alt: "Classroom wall science diagrams above wooden geometric solids and refracting telescope",
        },
      },
      atlFeature: {
        heading: "Atal Tinkering Lab",
        subheading: "Atal Innovation Mission · NITI Aayog",
        paragraphs: [
          "Recognised by the AIM and NITI Aayog wall plaque at the campus entrance, the Atal Tinkering Lab provides apparatus for applied experimentation.",
          "Lab tables hold articulated robotics arms, Arduino ultrasonic vehicles, student irrigation models, optical instruments, and wooden geometric solids.",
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
            alt: "Atal Tinkering Labs AIM NITI Aayog plaque mounted at Manjurmati High School",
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
          "Students engage directly with measurement, mechanical assembly, geometry, and basic astronomical observation.",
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
        "School life, friendships, morning assemblies, and growing up at Manjurmati High School, Lohardaga.",
      eyebrow: "School Life",
      heroHeading: "Life at Manjurmati",
      heroBanner: {
        src: "/media/editorial/banner-campus-life.webp",
        width: 1600,
        height: 800,
        alt: "Manjurmati High School students arriving across the main courtyard before morning assembly",
      },
      introStatement:
        "Much of what we remember about school happens beyond the classroom. The friendships we make, the mistakes we learn from and the responsibilities we gradually come to understand stay with us long after we leave.",
      communityFeature: {
        heading: "Growing Up at Manjurmati",
        subheading: undefined as string | undefined,
        paragraphs: [
          "School is where we begin to discover who we are. Not every day is easy, nor every lesson found in a textbook. Through successes and setbacks, we learn to take responsibility for ourselves and those around us.",
        ],
        image: {
          src: "/media/editorial/life-campus.webp",
          width: 960,
          height: 960,
          alt: "Elevated view of Manjurmati High School students gathered in ordered morning prayer lines across the courtyard",
        },
      },
      groundsFeature: {
        heading: "Beyond the Classroom",
        subheading: undefined as string | undefined,
        paragraphs: [
          "Morning assemblies, conversations between lessons, friendships and ordinary school days often become the memories we cherish most.",
        ],
        images: {
          topLeft: {
            src: "/media/editorial/campus-morning-43.webp",
            width: 720,
            height: 540,
            alt: "Students gathered in small groups across the courtyard before the morning bell",
          },
          topMid: {
            src: "/media/editorial/admissions-visit.webp",
            width: 800,
            height: 800,
            alt: "Students and staff walking along the tree-lined courtyard toward the main wing",
          },
          mainSquare: {
            src: "/media/editorial/feature-charts-11.webp",
            width: 960,
            height: 960,
            alt: "Classroom study benches, blue curtains, and subject diagrams inside Manjurmati High School",
          },
        },
      },
    },

    joiningPathways: {
    heading: "Joining Manjurmati",
    cards: [
      {
        id: "bal-vidyavesham",
        title: "Bal Vidyavesham",
        subtitle: "Nursery – Class V",
        caption:
          "Our English-medium primary school, where children begin their education and prepare for the years ahead.",
        href: "/bal-vidyavesham",
        actionLabel: "Explore Bal Vidyavesham",
        image: {
          src: "/media/editorial/balvid-card.webp",
          width: 437,
          height: 437,
          alt: "Blooming coral blossoms beside the shaded ground-floor veranda corridor at Bal Vidyavesham",
        },
      },
      {
        id: "manjurmati-high-school",
        title: "Manjurmati High School",
        subtitle: "Classes VI – X",
        caption:
          "We educate boys and girls in Hindi and English, placing equal importance on academic learning, discipline and character.",
        href: "/education",
        actionLabel: "Explore A Manjurmati Education",
        image: {
          src: "/media/editorial/admissions-visit.webp",
          width: 800,
          height: 800,
          alt: "Walkway between the two-storey classroom wings of Manjurmati High School looking toward the courtyard portico",
        },
      },
      {
        id: "admissions",
        title: "Admissions",
        caption:
          "Information for families wishing to join the school, including admission requirements, school visits and enrolment.",
        href: "/admissions",
        actionLabel: "Open Admissions",
        image: {
          src: "/media/editorial/admissions-information.webp",
          width: 800,
          height: 800,
          alt: "Open cobalt blue and brass entrance gates of Manjurmati High School looking into the main courtyard",
        },
      },
    ] satisfies readonly AdmissionsPathway[],
  },

  admissions: {
      title: "Admissions",
      metaDescription:
        "Admissions enquiries and school visit guidance for Manjurmati High School, Lohardaga.",
      eyebrow: "Joining the School",
      heroHeading: "Admissions",
      heroBanner: {
        src: "/media/editorial/banner-admissions.webp",
        width: 1600,
        height: 800,
        alt: "Open cobalt blue main entrance gates looking into the school courtyard",
      },
      introStatement:
        "Parents and guardians seeking admission details may enquire directly with the school office.",
      officeGuidance: {
        heading: "Office Guidance",
        paragraphs: [
          "Class availability, entry assessments, required transfer documents, and registration schedules are confirmed directly by school administration.",
          "Families are welcome to visit the campus in person to speak with the school office regarding both Bal Vidyavesham (Nursery to Class V) and Manjurmati High School (Classes VI to X).",
        ],
      },
    },

    balVidyavesham: {
      title: "Bal Vidyavesham",
      heroHeading: "BAL VIDYAVESHAM",
      heroSubtitle: "Junior Section of Manjurmati High School",
      heroBanner: {
        src: "/media/editorial/balvid-veranda.webp",
        width: 1024,
        height: 437,
        alt: "Shaded veranda walkway, tropical palms, and blooming coral flowers across the Bal Vidyavesham courtyard",
      },
      introParagraphs: [
        "Welcome to Bal Vidyavesham, the junior section of Manjurmati High School.",
        "We offer English-medium education from Nursery to Class V, laying the foundations for the years of learning that follow at Manjurmati.",
      ],
      earlyYears: {
        heading: "The Early Years",
        paragraphs: [
          "Children begin their school years at Bal Vidyavesham, learning to read, write, work together and become familiar with the routines of school life.",
        ],
        primaryImage: {
          src: "/media/editorial/balvid-classroom.webp",
          width: 1024,
          height: 437,
          alt: "Students seated at wooden classroom desks writing in notebooks beside open blue window shutters at Bal Vidyavesham",
        },
        primaryCaption: "In the classroom",
        secondaryImage: {
          src: "/media/editorial/balvid-building.webp",
          width: 1008,
          height: 424,
          alt: "Junior Section M.M. High School Bal Vidyavesham facade and tiled entrance canopy at Mahadev Ashram",
        },
        secondaryCaption: "Bal Vidyavesham campus building",
      },
      schoolLife: {
        heading: "Life at Bal Vidyavesham",
        primaryImage: {
          src: "/media/editorial/balvid-assembly.webp",
          width: 984,
          height: 436,
          alt: "Junior section students standing in ordered morning assembly lines beneath courtyard trees at Bal Vidyavesham",
        },
        primaryCaption: "Morning assembly",
        secondaryImage: {
          src: "/media/editorial/balvid-veranda.webp",
          width: 1024,
          height: 437,
          alt: "Flowering garden bed beside the Bal Vidyavesham veranda corridor",
        },
        secondaryCaption: "Around the school",
      },
      principal: {
        heading: "From the Principal",
        role: "Principal, Bal Vidyavesham",
        aspectClass: "aspect-[4/3]",
        portrait: {
          src: "/media/editorial/balvid-principal.webp",
          width: 552,
          height: 414,
          alt: "Principal of Bal Vidyavesham seated at her office desk surrounded by school books and records",
        },
      } satisfies InstitutionalStatementData,
      yearsAhead: {
        heading: "The Years Ahead",
        paragraphs: [
          "After Class V, pupils continue their education at Manjurmati High School, where Classes VI to X are taught with support in Hindi and English.",
        ],
        ctaLabel: "A Manjurmati Education",
        ctaHref: "/education",
        image: {
          src: "/media/editorial/education-main.webp",
          width: 1080,
          height: 1080,
          alt: "Interior of the science and Atal Tinkering laboratory at Manjurmati High School with blue curtains and wall diagrams",
        },
      },
      joining: {
        heading: "Joining Bal Vidyavesham",
        paragraphs: [
          "Families wishing to enquire about admission or visit Bal Vidyavesham may contact the school office.",
        ],
        links: [
          { label: "Admissions", href: "/admissions" },
          { label: "Contact & Visits", href: "/contact" },
        ],
      },
    },

    contact: {
      title: "Contact & Visits",
      metaDescription:
        "Address and visit information for Manjurmati High School, Mahadev Ashram, Lohardaga.",
      eyebrow: "General Enquiries",
      heroHeading: "Contact & Visits",
      heroBanner: {
        src: "/media/editorial/banner-contact.webp",
        width: 1600,
        height: 800,
        alt: "Ground-floor cobalt-pillared academic veranda corridor",
      },
      introStatement:
        "Manjurmati High School is situated at Mahadev Ashram in Lohardaga, Jharkhand.",
      records: [
        {
          id: "address",
          label: "Address",
          value: "Manjurmati High School, Mahadev Ashram, Lohardaga, Jharkhand, India",
        },
        {
          id: "location",
          label: "Directions",
          value: "Mahadev Ashram, Lohardaga",
          href: "https://www.google.com/maps/search/?api=1&query=Manjurmati+High+School+Mahadev+Ashram+Lohardaga+Jharkhand",
          actionText: "Open location in Google Maps",
        },
        {
          id: "enquiries",
          label: "Visits",
          value:
            "Enquiries regarding admissions and school records are received in person at the school office.",
        },
      ],
    },
  },

  relatedDestinations: {
    balVidyavesham: {
      id: "bal-vidyavesham",
      eyebrow: "Junior Section · Nursery – Class V",
      title: "Bal Vidyavesham",
      href: "/bal-vidyavesham",
      image: {
        src: "/media/editorial/balvid-card.webp",
        width: 437,
        height: 437,
        alt: "Shaded veranda walkway and coral blossoms at Bal Vidyavesham",
      },
    },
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
        alt: "Elevated courtyard view of Manjurmati High School morning prayer assembly",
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
          { label: "Bal Vidyavesham", href: "/bal-vidyavesham" },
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
