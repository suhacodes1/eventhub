import { createClient } from "@supabase/supabase-js";

const supabase = createClient('https://plllvlvdvfxnvnopqpfl.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsbGx2bHZkdmZ4bnZub3BxcGZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NjQxNjEsImV4cCI6MjA3NDM0MDE2MX0.bI2XxEPDhZ7QJtwt_N7Z7jFhNuvnZKPBBsU4_T7MuHU');

export { supabase };
