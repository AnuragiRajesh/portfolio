import { Cpu, FlaskConical, LayoutDashboard, Mail, PanelsTopLeft, Route } from 'lucide-react';
import type { AppDefinition } from '../../data/portfolio';

const ICONS = {
  workspace: LayoutDashboard,
  projects: PanelsTopLeft,
  career: Route,
  arsenal: Cpu,
  experiments: FlaskConical,
  connect: Mail,
};

export function AppIcon({
  icon,
  size = 16,
  strokeWidth = 1.7,
  className,
}: {
  icon: AppDefinition['icon'];
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const Icon = ICONS[icon];
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
