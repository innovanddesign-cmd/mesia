import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

export const getRestaurantId = async (userId) => {
  if (!userId) return null;
  const { data } = await supabase
    .from('restaurants')
    .select('id')
    .eq('user_id', userId)
    .single();
  return data?.id || null;
};
