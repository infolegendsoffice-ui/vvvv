export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'manager' | 'employee';
  company_id?: string;
}

export interface Company {
  id: string;
  name: string;
  manager_id: string;
  requires_work_objects: boolean;
  subscription_active: boolean;
  subscription_expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface WorkEntry {
  id: string;
  employee_id: string;
  company_id: string;
  work_date: string;
  hours: number;
  work_object?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  employee?: {
    full_name: string;
    email: string;
  };
}

export interface Invitation {
  id: string;
  company_id: string;
  email: string;
  invited_by: string;
  status: 'pending' | 'accepted' | 'expired';
  expires_at: string;
  created_at: string;
}

export interface AuthFormData {
  email: string;
  password: string;
  full_name?: string;
  role?: 'manager' | 'employee';
  company_name?: string;
  invitation_id?: string;
}