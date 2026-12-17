import {
  Hand, Users, House, Coffee, Utensils, ShoppingBasket, Sun, Clock, Map, History, CalendarDays, BookOpen,
  MessageCircle, Smile, Heart, User, Handshake, Briefcase, GraduationCap, ListChecks, Landmark, Scale, Quote,
  Scroll, Laugh, Lightbulb, Mic, Globe, TrendingUp, Feather, Newspaper, HeartHandshake, type LucideIcon,
} from 'lucide-react';
import type { TopicIcon as TopicIconName } from '@/content/schema';

export const TOPIC_ICONS: Record<TopicIconName, LucideIcon> = {
  hand: Hand, users: Users, house: House, coffee: Coffee, utensils: Utensils, 'shopping-basket': ShoppingBasket,
  sun: Sun, clock: Clock, map: Map, history: History, calendar: CalendarDays, 'book-open': BookOpen,
  'message-circle': MessageCircle, smile: Smile, heart: Heart, user: User, handshake: Handshake, briefcase: Briefcase,
  'graduation-cap': GraduationCap, 'list-checks': ListChecks, landmark: Landmark, scale: Scale, quote: Quote,
  scroll: Scroll, laugh: Laugh, lightbulb: Lightbulb, mic: Mic, globe: Globe, 'trending-up': TrendingUp,
  feather: Feather, newspaper: Newspaper, 'heart-handshake': HeartHandshake,
};

export function TopicIcon({ name, size = 26, className }: { name: TopicIconName; size?: number; className?: string }) {
  const Icon = TOPIC_ICONS[name] ?? BookOpen;
  return <Icon size={size} strokeWidth={1.9} className={className} aria-hidden />;
}
