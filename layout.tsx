import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Limo Eaze | Smarter Operations for Chauffeur Businesses',
  description: '24/7 reservations, dispatch and accounting support for limousine and chauffeur businesses worldwide.',
  metadataBase: new URL('https://limoeaze.com'),
  openGraph: { title: 'Limo Eaze | Smarter Operations', description: 'The operations partner behind every seamless journey.', url: 'https://limoeaze.com', siteName: 'Limo Eaze', type: 'website' }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
