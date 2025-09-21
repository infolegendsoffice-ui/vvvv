import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Auth helpers
export const signUp = async (email: string, password: string, metadata: any) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata
    }
  });
  return { data, error };
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

// Database helpers
export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      *,
      company:companies(*)
    `)
    .eq('id', userId)
    .single();
  
  return { data, error };
};

export const createCompany = async (name: string, managerId: string) => {
  const { data, error } = await supabase
    .from('companies')
    .insert({
      name,
      manager_id: managerId,
      subscription_active: true // For demo purposes
    })
    .select()
    .single();
  
  if (!error && data) {
    // Update user profile with company_id
    await supabase
      .from('profiles')
      .update({ company_id: data.id })
      .eq('id', managerId);
  }
  
  return { data, error };
};

export const getWorkEntries = async (companyId: string, month?: string) => {
  let query = supabase
    .from('work_entries')
    .select(`
      *,
      employee:profiles!work_entries_employee_id_fkey(full_name, email)
    `)
    .eq('company_id', companyId)
    .order('work_date', { ascending: false });
  
  if (month) {
    const startDate = `${month}-01`;
    const endDate = `${month}-31`;
    query = query.gte('work_date', startDate).lte('work_date', endDate);
  }
  
  const { data, error } = await query;
  return { data, error };
};

export const createWorkEntry = async (entry: {
  employee_id: string;
  company_id: string;
  work_date: string;
  hours: number;
  work_object?: string;
  notes?: string;
}) => {
  const { data, error } = await supabase
    .from('work_entries')
    .insert(entry)
    .select()
    .single();
  
  return { data, error };
};

export const updateCompanySettings = async (companyId: string, settings: {
  requires_work_objects?: boolean;
}) => {
  const { data, error } = await supabase
    .from('companies')
    .update(settings)
    .eq('id', companyId)
    .select()
    .single();
  
  return { data, error };
};

export const createInvitation = async (companyId: string, email: string, invitedBy: string) => {
  const { data, error } = await supabase
    .from('invitations')
    .insert({
      company_id: companyId,
      email,
      invited_by: invitedBy
    })
    .select()
    .single();
  
  return { data, error };
};

export const getInvitation = async (invitationId: string) => {
  const { data, error } = await supabase
    .from('invitations')
    .select(`
      *,
      company:companies(name)
    `)
    .eq('id', invitationId)
    .eq('status', 'pending')
    .gt('expires_at', new Date().toISOString())
    .single();
  
  return { data, error };
};

export const acceptInvitation = async (invitationId: string, userId: string) => {
  // Get invitation details
  const { data: invitation, error: invError } = await getInvitation(invitationId);
  if (invError || !invitation) return { error: invError };
  
  // Update user profile with company
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ company_id: invitation.company_id })
    .eq('id', userId);
  
  if (profileError) return { error: profileError };
  
  // Mark invitation as accepted
  const { error: invUpdateError } = await supabase
    .from('invitations')
    .update({ status: 'accepted' })
    .eq('id', invitationId);
  
  return { error: invUpdateError };
};