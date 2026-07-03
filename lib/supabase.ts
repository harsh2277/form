import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://strexkyavhgwjtcrpumt.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_92TsjmCy8SmYNg1rB2R7PA_IYvJWMHW';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
