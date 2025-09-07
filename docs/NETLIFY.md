Netlify serverless functions and environment variables

This project uses Netlify Functions (serverless) to run the Express server in production. Follow these steps to configure environment variables and deploy:

1) Environment variables (Netlify dashboard)
- In your Netlify site settings > Build & deploy > Environment > Environment variables, add:
  - SUPABASE_URL = https://<your-project>.supabase.co
  - SUPABASE_SERVICE_ROLE_KEY = <your-service-role-key>  (service role key, keep secret)
  - JWT_SECRET = <a strong random secret>

2) Local development
- Copy netlify/.env.example to netlify/.env and fill values for local testing.
- The Netlify function loader (netlify/functions/api.ts) loads dotenv in development so your local dev server can access the same env names.

3) Build settings
- The repository includes netlify.toml with build command and redirects configured.
- Netlify build command (from netlify.toml): npm run build:client
- Functions directory: netlify/functions
- Publish directory: dist/spa

4) Security
- Never commit production secrets to git. Use Netlify's environment variables UI or the Netlify CLI to set sensitive values.

5) Troubleshooting
- If functions fail due to missing SUPABASE variables, verify they are present in Netlify UI.
- Check function logs in the Netlify dashboard for errors.

If you want, I can also add a CI workflow that validates env presence before deploy.
