import {
  BriefcaseBusiness,
  Building2,
  CodeXml,
  GraduationCap,
  HeartPulse,
  Landmark,
  LayoutGrid,
  Megaphone,
  Palette,
  Plane,
  Settings2,
  ShoppingBag,
  Sparkles,
  Truck,
  Users,
  Wrench,
  Clock3,
  type LucideIcon,
} from "lucide-react";
const subjects: [RegExp, LucideIcon][] = [
  [/technology|software|developer|programming|data |cyber/i, CodeXml],
  [/design|creative|art |media/i, Palette],
  [/health|medical|pharma/i, HeartPulse],
  [/business|finance|bank|legal/i, Landmark],
  [/tourism|hotel|hospitality|travel/i, Plane],
  [/education|teaching/i, GraduationCap],
  [/logistics|transport/i, Truck],
  [/marketing|advertis/i, Megaphone],
  [/sales|retail/i, ShoppingBag],
  [/engineering|construction|manufactur/i, Wrench],
  [/human resources|recruit/i, Users],
  [/companies/i, Building2],
  [/job types/i, Clock3],
  [/job/i, BriefcaseBusiness],
  [/skills/i, Sparkles],
  [/settings/i, Settings2],
];
const tones = [
  "bg-blue-100 text-blue-700",
  "bg-violet-100 text-violet-700",
  "bg-teal-100 text-teal-800",
  "bg-orange-100 text-orange-800",
  "bg-pink-100 text-pink-700",
  "bg-cyan-100 text-cyan-800",
];
export default function TopicIcon({
  name,
  index,
}: {
  name: string;
  index: number;
}) {
  const Icon =
    subjects.find(([pattern]) => pattern.test(name))?.[1] ?? LayoutGrid;
  return (
    <span
      aria-hidden="true"
      className={
        "inline-grid shrink-0 place-items-center rounded-2xl size-12 " +
        tones[index % tones.length]
      }
    >
      <Icon size={24} strokeWidth={1.9} />
    </span>
  );
}
