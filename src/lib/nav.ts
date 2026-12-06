export type NavIcon =
  | 'landmark'
  | 'users'
  | 'briefcase'
  | 'building'
  | 'scale'
  | 'map-pin'
  | 'mail'
  | 'heart'
  | 'sprout'
  | 'road'
  | 'leaf'
  | 'compass'
  | 'book';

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
        title: 'Le Gouvernement',
        items: [
          {
            label: 'Le Gouverneur',
            href: '/gouvernement/gouverneur/',
            icon: 'landmark',
          },
          {
            label: 'Le Gouvernement (tous les membres)',
            href: '/gouvernement/#autorites',
            icon: 'users',
          },
          {
            label: 'Les institutions',
            href: '/gouvernement/#institutions',
            icon: 'building',
          },
          {
            label: 'Les territoires',
            href: '/gouvernement/#territoires',
            icon: 'map-pin',
          },
        ],
      },
    ],
  },
  {
    label: 'Publications',
    href: '/actualites/',
    columns: [
      {
        title: 'Publications',
        items: [
          {
            label: 'Actualités',
            href: '/actualites/',
            icon: 'book',
          },
          {
            label: 'Communiqués',
            href: '/communiques/',
            icon: 'mail',
          },
          {
            label: 'Rapports',
            href: '/rapports/',
            icon: 'briefcase',
          },
        ],
      },
    ],
  },
];

export function isCurrentPath(currentPath: string, href: string): boolean {
  const path = href.split('#')[0];
  if (path === '/') return currentPath === '/';
  return currentPath.startsWith(path);
}

export function isNavItemActive(currentPath: string, item: NavItem): boolean {
  if (isCurrentPath(currentPath, item.href)) return true;

  return (
    item.columns?.some((column) =>
      column.items.some((link) => isCurrentPath(currentPath, link.href.split('#')[0])),
    ) ?? false
  );
}
