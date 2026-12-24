import { buildSrc } from "@imagekit/next";

export const landingVideoUrl = buildSrc({
  urlEndpoint: "https://ik.imagekit.io/TeacherGamer/Site/",
  src: "/landing-video.mp4",
});
