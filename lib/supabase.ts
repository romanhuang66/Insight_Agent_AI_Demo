import {createClient,SupabaseClient} from '@supabase/supabase-js';
export function cloudConfigured(){return !!process.env.NEXT_PUBLIC_SUPABASE_URL&&!!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}
let client:SupabaseClient|null=null;
export function supabase(){if(!cloudConfigured())return null;return client??=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)}
