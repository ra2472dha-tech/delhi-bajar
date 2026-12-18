import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Delhi Bajar - Superfast Satta King Result & Chart',
    short_name: 'Delhi Bajar',
    description:
      'Delhi Bajar Satta King Live Result Today, Delhi Bajar Chart, Gali, Desawar, Faridabad & Ghaziabad Record Chart.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F1F1F1',
    theme_color: '#33CC99',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
