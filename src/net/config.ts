// Public addresses of the online services. The key is the publishable one, made to be seen by everybody: it only opens what supabase/schema.sql allows.
/// <reference types="vite/client" />
const E = import.meta.env;
export const NET = { supabase: (E.VITE_SUPABASE_URL as string) ?? '', key: (E.VITE_SUPABASE_KEY as string) ?? '', server: (E.VITE_SERVER as string) ?? '', site: 'https://brainrot-legends.vercel.app' };
export const ONLINE = !!(NET.supabase && NET.key && NET.server);
