export type NavIcon =
  | 'landmark'
  | 'users'
  | 'briefcase'
  | 'building'
  | 'scale'
  | 'map-pin'
  | 'mail';

export interface NavLink {
  label: string;
  href: string;
  description?: string;
  icon?: NavIcon;
}

export interface NavColumn {
  title: string;
  items: NavLink[];
}

export interface NavItem {
  label: string;
  href: string;
  columns?: NavColumn[];
}

export const navigation: NavItem[] = [
  { label: 'Accueil', href: '/' },
  {
    label: 'Le Gouvernement',
    href: '/gouvernement/',
    columns: [
      {
        title: 'Les responsables',
        items: [
          {
            label: 'Le Gouverneur',
            href: '/gouvernement/gouverneur/',
            description: 'Vision et coordination de l’exécutif provincial.',
            icon: 'landmark',
          },
          {
            label: 'Le Vice-Gouverneur',
            href: '/gouvernement/vice-gouverneur/',
            description: 'Appui à la coordination de l’action gouvernementale.',
            icon: 'users',
          },
          {
            label: 'Le Ministre provincial',
            href: '/gouvernement/ministre/',
            description: 'Mise en œuvre des politiques provinciales.',
            icon: 'briefcase',
          },
          {
            label: 'Le Cabinet',
            href: '/gouvernement/cabinet/',
            description: 'Organisation du service auprès du Gouvernorat.',
            icon: 'building',
          },
        ],
      },
      {
        title: 'Le Gouvernement',
        items: [
          {
            label: 'Les institutions',
            href: '/gouvernement/#institutions',
            description: 'Gouvernorat, Assemblée provinciale et administrations.',
            icon: 'landmark',
          },
          {
            label: 'Les valeurs',
            href: '/gouvernement/#valeurs',
            description: 'Les principes qui guident l’action publique.',
            icon: 'scale',
          },
          {
            label: 'Les territoires',
            href: '/gouvernement/#territoires',
            description: 'Une province, sept territoires et une ville.',
            icon: 'map-pin',
          },
        ],
      },
      {
        title: 'En savoir plus',
        items: [
          {
            label: 'Tous les collaborateurs',
            href: '/gouvernement/#autorites',
            description: 'Les visages du Gouvernement provincial du Maniema.',
            icon: 'users',
          },
          {
            label: 'Nous contacter',
            href: '/contact/',
            description: 'Une question, une demande ou une suggestion ?',
            icon: 'mail',
          },
        ],
      },
    ],
  },
  { label: 'Nos missions', href: '/missions/' },
  { label: 'Actualités', href: '/actualites/' },
  { label: 'Communiqués', href: '/communiques/' },
  { label: 'Rapports', href: '/rapports/' },
];

export function isCurrentPath(currentPath: string, href: string): boolean {
  if (href === '/') return currentPath === '/';
  return currentPath.startsWith(href);
}
