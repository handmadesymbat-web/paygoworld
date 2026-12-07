import {
  Award,
  Briefcase,
  Building2,
  CalendarCheck,
  CarFront,
  CreditCard,
  FileBadge2,
  Globe,
  GraduationCap,
  Landmark,
  Package,
  PawPrint,
  Plane,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Ticket,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';

interface CategoryIconProps {
  iconName: string;
  className?: string;
}

export function CategoryIcon({ iconName, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (iconName) {
    case 'CreditCard':
      return <CreditCard className={className} strokeWidth={1.75} />;
    case 'Landmark':
      return <Landmark className={className} strokeWidth={1.75} />;
    case 'Stethoscope':
      return <Stethoscope className={className} strokeWidth={1.75} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed className={className} strokeWidth={1.75} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} strokeWidth={1.75} />;
    case 'Package':
      return <Package className={className} strokeWidth={1.75} />;
    case 'CarFront':
      return <CarFront className={className} strokeWidth={1.75} />;
    case 'Ticket':
      return <Ticket className={className} strokeWidth={1.75} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} strokeWidth={1.75} />;
    case 'Wrench':
      return <Wrench className={className} strokeWidth={1.75} />;
    case 'Sparkles':
      return <Sparkles className={className} strokeWidth={1.75} />;
    case 'PawPrint':
      return <PawPrint className={className} strokeWidth={1.75} />;
    case 'CalendarCheck':
      return <CalendarCheck className={className} strokeWidth={1.75} />;
    case 'GraduationCap':
      return <GraduationCap className={className} strokeWidth={1.75} />;
    case 'Building2':
      return <Building2 className={className} strokeWidth={1.75} />;
    case 'FileBadge2':
      return <FileBadge2 className={className} strokeWidth={1.75} />;
    case 'Briefcase':
      return <Briefcase className={className} strokeWidth={1.75} />;
    case 'Plane':
      return <Plane className={className} strokeWidth={1.75} />;
    case 'Globe':
      return <Globe className={className} strokeWidth={1.75} />;
    case 'Award':
      return <Award className={className} strokeWidth={1.75} />;
    default:
      return <Sparkles className={className} strokeWidth={1.75} />;
  }
}
