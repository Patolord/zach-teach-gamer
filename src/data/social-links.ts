import { Music } from "lucide-react";
import {
  Discord,
  Facebook,
  Instagram,
  Linkedin,
  Substack,
  Twitter,
  Youtube,
} from "@/components/ui/brand-icons";

export const DISCORD_URL = "https://discord.gg/d22JUxa7Be";

/** Main networks, shown on the home page and the contact page. */
export const mainSocialLinks = [
  {
    id: "facebook",
    name: "Facebook",
    href: "https://www.facebook.com/TeacherGamerHandbook",
    icon: Facebook,
    color: "#1877F2",
  },
  {
    id: "twitter",
    name: "Twitter / X",
    href: "https://x.com/TeacherGamerZ",
    icon: Twitter,
    color: "#1DA1F2",
  },
  {
    id: "youtube",
    name: "YouTube",
    href: "https://www.youtube.com/@zachrez6562",
    icon: Youtube,
    color: "#FF0000",
  },
  {
    id: "instagram",
    name: "Instagram",
    href: "https://www.instagram.com/teachergamerhandbook/",
    icon: Instagram,
    color: "#E4405F",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/2591103",
    icon: Linkedin,
    color: "#0A66C2",
  },
] as const;

export const allSocialLinks = [
  ...mainSocialLinks,
  { name: "Discord", href: DISCORD_URL, icon: Discord, color: "#5865F2" },
  {
    name: "Substack",
    href: "https://zacharyreznichek.substack.com/subscribe",
    icon: Substack,
    color: "#FF6719",
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@teachergamerz",
    icon: Music,
    color: "#FE2C55",
  },
];
