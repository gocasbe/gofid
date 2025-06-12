import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gofid',
    short_name: 'Gofid',
    description: 'Programme de fidélité innovant pour les commerces',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#F25828',
    orientation: 'portrait',
    icons: [
      {
        src: '/images/logoMaduka.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/images/logoMaduka.png',
        sizes: '512x512',
        type: 'image/png'
      }
    ]
  }
}
