## Production Deployment

### 1. Environment Variables

Create a `.env` file in your production environment (e.g., Vercel, Netlify) with the following variables:

| Variable                     | Description                                                         |
| :--------------------------- | :------------------------------------------------------------------ |
| `VITE_CONVEX_URL`            | Your Convex deployment URL                                          |
| `VITE_IMAGEKIT_PUBLIC_KEY`   | Your ImageKit public key                                            |
| `VITE_IMAGEKIT_URL_ENDPOINT` | Your ImageKit URL endpoint (e.g., `https://ik.imagekit.io/your-id`) |

### 2. Deployment Steps

#### Frontend (Vercel/Netlify)

1. Link your repository.
2. Set the build command to `npm run build`.
3. Set the output directory to `dist`.
4. Configure the environment variables mentioned above.

#### Backend (Convex)

1. Run `npx convex deploy` to deploy your schema and functions to production.
2. Set the admin password as a **Convex** env var (server-only, never `VITE_*`):
   `npx convex env set ADMIN_PASSWORD '<strong password>' --prod`.
   Logging in at `/login` checks it server-side and issues a 30-day session token
   that every admin mutation re-validates.

## Optimization Features

- **Code Splitting**: Routes are lazy-loaded to minimize initial bundle size.
- **SEO Ready**: Dynamic meta tags and canonical URLs for better search engine visibility.
- **Optimized Images**: Integrated with ImageKit for production-ready image delivery.
