/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '*.supabase.co',
                pathname: '/storage/v1/object/public/**',
            },
        ],
    },
    experimental: {
        serverActions: {
            bodySizeLimit: '2mb',
        },
    },
    redirects: async () => {
        return [
            {
                source: '/',
                destination: '/dashboard',
                permanent: true
            },
            {
                source: '/celulas',
                destination: '/secretaria/celulas',
                permanent: false
            },
            {
                source: '/celulas/:id',
                destination: '/secretaria/celulas/:id',
                permanent: false
            }
        ];
    }
};

module.exports = nextConfig;
