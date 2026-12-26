import {
  Atom,
  BookOpen,
  Boxes,
  Braces,
  FileCode2,
  FlaskConical,
  Gauge,
  GitBranch,
  Globe,
  Layers,
  Palette,
  type LucideIcon,
} from "lucide-react";

const TOPIC_ICONS: Record<string, LucideIcon> = {
  Atom,
  BookOpen,
  Boxes,
  Braces,
  FileCode2,
  FlaskConical,
  Gauge,
  GitBranch,
  Globe,
  Layers,
  Palette,
};

export const TOPIC_ICON_NAMES = Object.keys(TOPIC_ICONS);

export function TopicIcon({ name, className }: { name: string; className?: string }) {
  const Icon = TOPIC_ICONS[name] ?? BookOpen;
  return <Icon className={className} aria-hidden="true" />;
}
