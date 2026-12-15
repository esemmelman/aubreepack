# Camp packing list
Private ChatGPT Site backed by the bnaimitzvah Supabase project. The API uses PACK_API_KEY (publishable key) and PACK_TOKEN (random server-only secret). The SHA-256 digest in supabase.sql must match PACK_TOKEN. The schema is already applied. The original D1 migration is retained for history only.

Run npm ci and npm run dev for development. Supply the two variables as local Worker secrets. Deploy through Sites from the same revision pushed to GitHub.
