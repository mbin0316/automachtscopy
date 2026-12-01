import React from 'react';
import {
  ArrowRight, ArrowUpRight, ArrowLeft, ChevronRight, ChevronLeft, Share2, Link2,
  PhoneIncoming, Brain, CalendarCheck, MessageCircle,
  PhoneCall, MessagesSquare, Contact, FileText, Workflow, WandSparkles,
  ScanSearch, Bot, TrendingUp,
  Plus, Check, Mail, MapPin, Globe, Menu, X,
  ShieldCheck, Radio, Users, LineChart,
  Building2, User, LogOut, Search, Bell,
  BarChart3, Phone, Calendar,
  PhoneMissed, Activity, Clock, Mic, Lock, LockKeyhole,
  Server, Scale, HeartHandshake,
  Code2, PanelsTopLeft, Smartphone, CloudCog, Database,
  Gauge, UsersRound, Compass, Layers3, Rocket, Wrench,
  Network, CheckCircle2, CircleCheckBig, ChartNoAxesCombined, Braces, Boxes,
  type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  share: Share2, link: Link2,
  'arrow-right': ArrowRight, 'arrow-up-right': ArrowUpRight, 'arrow-left': ArrowLeft,
  'chevron-right': ChevronRight, 'chevron-left': ChevronLeft,
  'phone-incoming': PhoneIncoming, brain: Brain, 'calendar-check': CalendarCheck,
  'message-circle': MessageCircle, 'phone-call': PhoneCall, 'messages-square': MessagesSquare,
  contact: Contact, 'file-text': FileText, workflow: Workflow, 'wand-sparkles': WandSparkles,
  'scan-search': ScanSearch, bot: Bot, 'trending-up': TrendingUp,
  plus: Plus, check: Check, mail: Mail, 'map-pin': MapPin, globe: Globe, menu: Menu, x: X,
  'shield-check': ShieldCheck, radio: Radio, users: Users, 'line-chart': LineChart,
  'building-2': Building2, user: User, 'log-out': LogOut, search: Search, bell: Bell,
  'bar-chart-3': BarChart3, phone: Phone, calendar: Calendar,
  'phone-missed': PhoneMissed, activity: Activity, clock: Clock, mic: Mic, lock: Lock,
  'lock-keyhole': LockKeyhole, 'circle-check-big': CircleCheckBig,
  'chart-no-axes-combined': ChartNoAxesCombined,
  server: Server, scale: Scale, 'heart-handshake': HeartHandshake,
  'code-2': Code2, 'panels-top-left': PanelsTopLeft, smartphone: Smartphone,
  'cloud-cog': CloudCog, database: Database, gauge: Gauge,
  'users-round': UsersRound, compass: Compass, 'layers-3': Layers3,
  rocket: Rocket, wrench: Wrench, network: Network,
  'check-circle-2': CheckCircle2, braces: Braces, boxes: Boxes,
};

export interface IconProps {
  name: string;
  size?: number;
  stroke?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Lucide icon wrapper — kebab-case `name`, 2px rounded stroke by default. */
export const Icon: React.FC<IconProps> = ({ name, size = 20, stroke = 2, color, className, style }) => {
  const Cmp = MAP[name];
  if (!Cmp) return null;
  return (
    <span
      className={'am-ico ' + (className || '')}
      style={{ display: 'inline-flex', width: size, height: size, color, ...style }}
      aria-hidden="true"
    >
      <Cmp size={size} strokeWidth={stroke} />
    </span>
  );
};
