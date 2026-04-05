
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  experimental: {
    allowedDevOrigins: ["https://6000-firebase-studio-1759408861444.cluster-mwsteha33jfdowtvzffztbjcj6.cloudworkstations.dev"],
  },
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'colourful-tan-qlc1je64wp.edgeone.app',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'sensible-silver-7niisj2odu.edgeone.app',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'ultimate-orange-vxmbxb3cla.edgeone.app',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'flaky-lime-4vmtho0rzz.edgeone.app',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'broken-sapphire-pdadt1ankj.edgeone.app',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'static.wikia.nocookie.net',
        port: '',
        pathname: '/**',
      }
    ],
  },
};

export default nextConfig;
