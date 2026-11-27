import {
  Car,
  GraduationCap,
  HeartPulse,
  Home,
  MoreHorizontal,
  Ticket,
  Utensils,
  Zap,
} from 'lucide-react';
import { CategoryId } from '../types/finance';

interface CategoryIconProps {
  category: CategoryId;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-4 h-4' }: CategoryIconProps) {
  switch (category) {
    case 'moradia':
      return <Home className={className} aria-hidden="true" />;
    case 'alimentacao':
      return <Utensils className={className} aria-hidden="true" />;
    case 'transporte':
      return <Car className={className} aria-hidden="true" />;
    case 'contas':
      return <Zap className={className} aria-hidden="true" />;
    case 'saude':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'lazer':
      return <Ticket className={className} aria-hidden="true" />;
    case 'educacao':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'outros':
    default:
      return <MoreHorizontal className={className} aria-hidden="true" />;
  }
}
