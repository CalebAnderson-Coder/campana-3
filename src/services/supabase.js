import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://alhpbcycmubhazjpmhvi.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFsaHBiY3ljbXViaGF6anBtaHZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4NTEzNjcsImV4cCI6MjA4NDQyNzM2N30.ZL85oIzW49KLo0OnO2kRywtYvJ5IkNkcgCa2CvSiBzw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
