import {
  BookOpen, Building2, Calendar, ChartLine, Columns3, FileText, Gauge, Grid3x3, House, KeyRound, Layers,
  Megaphone, Play, Settings, Shield, SlidersHorizontal, Star, Table2, Target, Upload, Users, Video,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  house: House, target: Target, table: Table2, building: Building2, star: Star, columns: Columns3,
  calendar: Calendar, megaphone: Megaphone, book: BookOpen, play: Play, video: Video, gauge: Gauge,
  users: Users, shield: Shield, key: KeyRound, layers: Layers, grid: Grid3x3, chart: ChartLine,
  upload: Upload, sliders: SlidersHorizontal, file: FileText, settings: Settings,
};

export function NavIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? FileText;
  return <Icon className={className ?? "size-[18px]"} aria-hidden />;
}
