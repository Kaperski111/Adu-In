import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const supabaseUrl = 'https://bnhxgoqndmnsrywqufux.supabase.co/';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJuaHhnb3FuZG1uc3J5d3F1ZnV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5NDM0NTcsImV4cCI6MjA3OTUxOTQ1N30.wIqwtrx34CjKO8S8ZX5D0q4mVEqMEyy06aA2a7nCQcg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // important for mobile
  },
});