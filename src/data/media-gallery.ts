/**
 * Gallery photos in display order: [file name, caption key, category].
 * Files live in the ImageKit `Gallery` folder, captions in
 * `messages/<locale>/media.json` under `gallery.images`.
 */
const photos = [
  ["DSC01241.jpg", "gamingSession", "sessions"],
  ["DSC01266.jpg", "groupActivity", "sessions"],
  ["D_D 024b.jpg", "dndAdventure", "sessions"],
  ["D_D 055.jpg", "tabletopGaming", "sessions"],
  ["FVMV8019.JPG", "learningMoment", "learning"],
  ["IMG_0186_2177x1633.jpg", "classroomSession", "learning"],
  ["IMG_1332.JPG", "studentEngagement", "learning"],
  ["IMG_1782.JPG", "creativePlay", "sessions"],
  ["IMG_2452.JPG", "workshopActivity", "workshops"],
  ["IMG_2461c.JPG", "gameMasterTeaching", "workshops"],
  ["IMG_2510.JPG", "collaborativeLearning", "learning"],
  ["IMG_2553.JPG", "rpgSession", "sessions"],
  ["IMG_2936bb.jpg", "characterBuilding", "workshops"],
  ["IMG_2945b.jpg", "storytellingSession", "sessions"],
  ["IMG_2956.JPG", "teamCollaboration", "learning"],
  ["IMG_2990.JPG", "adventurePlanning", "sessions"],
  ["IMG_3228b.jpg", "gameSetup", "sessions"],
  ["IMG_3301.JPG", "studentFocus", "learning"],
  ["IMG_3337b.jpg", "interactiveLearning", "learning"],
  ["IMG_3461.JPG", "groupDiscussion", "workshops"],
  ["IMG_3758a.jpg", "creativeExpression", "workshops"],
  ["IMG_3768b.jpg", "problemSolving", "learning"],
  ["IMG_4842.JPG", "gamingFun", "sessions"],
  ["IMG_5101.JPG", "classroomAdventure", "learning"],
  ["IMG_5152b.JPG", "teamBuilding", "workshops"],
  ["IMG_5273.JPG", "imaginationAtWork", "sessions"],
  ["IMG_5358.JPG", "learningThroughPlay", "learning"],
  ["IMG_5394.JPG", "gameMastering", "workshops"],
  ["IMG_5467.JPG", "studentCreativity", "learning"],
  ["IMG_5672.JPG", "adventureTime", "sessions"],
  ["IMG_5888 (2).JPG", "collaborativeStory", "sessions"],
  ["IMG_5909n.jpg", "workshopMoment", "workshops"],
  ["IMG_6022b.JPG", "teacherGamerSession", "sessions"],
  ["IMG_6082d.jpg", "engagedLearners", "learning"],
  ["IMG_6123paint.JPG", "miniaturePainting", "workshops"],
  ["IMG_6515b.JPG", "rolePlayingFun", "sessions"],
  ["IMG_6776bpan.jpg", "panoramicSession", "sessions"],
  ["IMG_6781b.JPG", "gamingGroup", "sessions"],
  ["IMG_7477.JPG", "teachingMoment", "learning"],
  ["IMG_7717.JPG", "studentAchievement", "learning"],
  ["IMG_9471b.JPG", "gameNight", "sessions"],
  ["LGVT5638b.jpg", "specialEvent", "workshops"],
  ["ZachZoomTeach1.png", "onlineTeaching", "learning"],
  ["_ZAR2710b.jpg", "behindTheScenes", "workshops"],
] as const;

export const galleryItems = photos.map(([filename, id, category]) => ({
  id,
  category,
  src: `https://ik.imagekit.io/TeacherGamer/Gallery/${filename}`,
}));

export const galleryFilters = [
  "all",
  ...new Set(galleryItems.map((item) => item.category)),
] as const;
