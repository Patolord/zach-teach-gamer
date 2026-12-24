import type { Messages } from "next-intl";

type MapMessages = Messages["map"];
type Coordinates = [longitude: number, latitude: number];

/** Labels for ids below live in `messages/<locale>/map.json`. */
interface TeacherProfile {
  id: number;
  name: string;
  city: string;
  country: string;
  coordinates: Coordinates;
  specialties: (keyof MapMessages["specialties"])[];
  certificates: (keyof MapMessages["certificates"])[];
  avatar: string;
  contactLinks: { type: keyof MapMessages["contactLabels"]; href: string }[];
}

const zach: Pick<
  TeacherProfile,
  "name" | "specialties" | "certificates" | "avatar" | "contactLinks"
> = {
  name: "Zachary Reznichek",
  specialties: [
    "teacherTraining",
    "curriculumDevelopment",
    "sel",
    "gbl",
    "pbl",
    "rpgFacilitation",
    "improvFacilitation",
    "narrativeDesign",
    "professionalDming",
    "communityBuilding",
    "corporateTraining",
    "keynoteSpeaking",
  ],
  certificates: [
    "bsDesign",
    "maEducation",
    "eslCertificate",
    "mindfulnessCertificate",
    "founderTeacherGamer",
    "authorHandbook",
    "coFounderDaVinci",
  ],
  avatar: "/teachers/zachary-reznichek.png",
  contactLinks: [
    { type: "linkedin", href: "https://www.linkedin.com/in/zreznichek/" },
    { type: "discord", href: "https://discord.gg/XxFWwRB4h" },
    {
      type: "instagram",
      href: "https://www.instagram.com/teachergamerhandbook",
    },
  ],
};

export const teacherLocations: TeacherProfile[] = [
  {
    id: 1,
    name: "Bruno Cobbi",
    city: "São Paulo",
    country: "Brazil",
    coordinates: [-46.6333, -23.5505],
    specialties: [
      "gameBasedLearning",
      "rpgFacilitation",
      "narrativeDesign",
      "professionalDming",
      "creativeStrategy",
      "communityBuilding",
      "corporateTraining",
      "publicSpeaking",
      "digitalMarketing",
      "copywriting",
      "translationEnPtBr",
      "martialArts",
      "humanCenteredDesign",
      "decentralizedLeadership",
    ],
    certificates: [
      "baMultimediaDesign",
      "targetTealCorporateFacilitation",
      "targetTealCultureHacking",
      "futureOfStorytelling",
      "businessExperienceTracksale",
      "humanizedMarketing",
      "tgIntroMultiverse",
      "tgLevel1",
    ],
    avatar: "/teachers/bruno-cobbi.jpg",
    contactLinks: [
      { type: "instagram", href: "https://www.instagram.com/brunocobbi/" },
      { type: "linkedin", href: "https://www.linkedin.com/in/brunocobbi/" },
    ],
  },
  {
    id: 2,
    ...zach,
    city: "Montreal",
    country: "Canada",
    coordinates: [-73.5673, 45.5017],
  },
  {
    id: 3,
    ...zach,
    city: "Bayonne",
    country: "France",
    coordinates: [-1.4748, 43.4929],
  },
  {
    id: 4,
    ...zach,
    city: "Los Angeles",
    country: "USA",
    coordinates: [-118.2437, 34.0522],
  },
  {
    id: 5,
    name: "Dennis Grillo de Albuquerque",
    city: "Johnson City",
    country: "USA",
    coordinates: [-82.3534, 36.3134],
    specialties: [
      "gbl",
      "pbl",
      "rpgFacilitation",
      "narrativeDesign",
      "professionalDming",
      "creativeStrategy",
      "communityBuilding",
      "corporateTraining",
      "publicSpeaking",
      "digitalMarketing",
      "copywriting",
      "translationEnPtBrEn",
    ],
    certificates: ["baNursing", "tgIntroLevel1", "daVinciIntroLevel1"],
    avatar: "/teachers/dennis-grillo-de-albuquerque.png",
    contactLinks: [
      {
        type: "linkedin",
        href: "https://www.linkedin.com/in/dennis-grillo-de-albuquerque-2b06079b/",
      },
      { type: "discord", href: "https://discord.com/users/488381757821812796" },
    ],
  },
  {
    id: 6,
    name: "Randy Ryes",
    city: "Ubud",
    country: "Indonesia",
    coordinates: [115.2589, -8.5069],
    specialties: [
      "lessonPlanDevelopment",
      "sel",
      "gbl",
      "pbl",
      "rpgFacilitation",
      "improvFacilitation",
      "professionalDming",
      "communityBuilding",
      "eventOrganising",
      "personalLogoFacilitation",
    ],
    certificates: [
      "nvcIntensive",
      "tgIntroLevel1Level2",
      "daVinciIntroLevel1Level2",
    ],
    avatar: "/teachers/randy-ryes.png",
    contactLinks: [
      { type: "linkedin", href: "https://www.linkedin.com/in/randyryes/" },
      { type: "instagram", href: "https://www.instagram.com/dnd_by.randys/" },
    ],
  },
  {
    id: 7,
    name: "Dr. Kevin Jennings",
    city: "Chickasha",
    country: "USA",
    coordinates: [-97.9364, 35.0526],
    specialties: [
      "professor",
      "educationalLeadership",
      "skillAcquisition",
      "gameBasedLearning",
    ],
    certificates: ["doctorateEducationalLeadership"],
    avatar: "/teachers/kevin-jennings.png",
    contactLinks: [
      { type: "email", href: "mailto:KJennigs1987@gmail.com" },
      {
        type: "linkedin",
        href: "https://www.linkedin.com/in/kevin-jennings-edd-198209a5/",
      },
    ],
  },
];

export const workshopLocations = [
  {
    id: "columbusOh2026",
    city: "Columbus",
    region: "Ohio",
    country: "USA",
    coordinates: [-82.9988, 39.9612] as Coordinates,
    highlights: ["live", "practice", "method"],
  },
] as const;

export type Teacher = TeacherProfile;
export type Workshop = (typeof workshopLocations)[number];
