import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jzydiatkatmqbropbmru.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp6eWRpYXRrYXRtcWJyb3BibXJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwODQ3NDEsImV4cCI6MjA4ODY2MDc0MX0.F2sD0BZ0cLHmHpRhWWlY5GAE6BHEhTEZgH2IJfTqzNc';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
