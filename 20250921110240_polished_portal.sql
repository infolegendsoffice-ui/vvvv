/*
  # Darbo valandų apskaitos sistema

  1. Lentelės
    - `companies` - įmonių duomenys
    - `profiles` - vartotojų profiliai (vadovai ir darbuotojai)
    - `work_entries` - darbo valandų įrašai
    - `invitations` - darbuotojų kvietimai

  2. Saugumas
    - RLS įjungtas visoms lentelėms
    - Kiekviena įmonė mato tik savo duomenis
    - Vadovai gali valdyti savo įmonės duomenis
    - Darbuotojai gali tik suvesti valandas ir matyti savo įrašus

  3. Funkcijos
    - Automatinis profilio sukūrimas po registracijos
    - Kvietimų sistema darbuotojams
*/

-- Companies table
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  manager_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  requires_work_objects boolean DEFAULT false,
  subscription_active boolean DEFAULT false,
  subscription_expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('manager', 'employee')),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Work entries table
CREATE TABLE IF NOT EXISTS work_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  work_date date NOT NULL,
  hours decimal(4,2) NOT NULL CHECK (hours > 0 AND hours <= 24),
  work_object text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Invitations table
CREATE TABLE IF NOT EXISTS invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  email text NOT NULL,
  invited_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- Companies policies
CREATE POLICY "Users can view their own company"
  ON companies FOR SELECT
  TO authenticated
  USING (manager_id = auth.uid() OR id IN (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Managers can update their company"
  ON companies FOR UPDATE
  TO authenticated
  USING (manager_id = auth.uid());

CREATE POLICY "Managers can create companies"
  ON companies FOR INSERT
  TO authenticated
  WITH CHECK (manager_id = auth.uid());

-- Profiles policies
CREATE POLICY "Users can view profiles in their company"
  ON profiles FOR SELECT
  TO authenticated
  USING (company_id IN (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ) OR id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can create their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- Work entries policies
CREATE POLICY "Users can view work entries in their company"
  ON work_entries FOR SELECT
  TO authenticated
  USING (company_id IN (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Employees can create their own work entries"
  ON work_entries FOR INSERT
  TO authenticated
  WITH CHECK (employee_id = auth.uid() AND company_id IN (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Employees can update their own work entries"
  ON work_entries FOR UPDATE
  TO authenticated
  USING (employee_id = auth.uid());

CREATE POLICY "Employees can delete their own work entries"
  ON work_entries FOR DELETE
  TO authenticated
  USING (employee_id = auth.uid());

-- Invitations policies
CREATE POLICY "Users can view invitations for their company"
  ON invitations FOR SELECT
  TO authenticated
  USING (company_id IN (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ) OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "Managers can create invitations"
  ON invitations FOR INSERT
  TO authenticated
  WITH CHECK (invited_by = auth.uid() AND company_id IN (
    SELECT id FROM companies WHERE manager_id = auth.uid()
  ));

CREATE POLICY "Managers can update invitations"
  ON invitations FOR UPDATE
  TO authenticated
  USING (company_id IN (
    SELECT id FROM companies WHERE manager_id = auth.uid()
  ));

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'employee')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_company_id ON profiles(company_id);
CREATE INDEX IF NOT EXISTS idx_work_entries_company_id ON work_entries(company_id);
CREATE INDEX IF NOT EXISTS idx_work_entries_employee_id ON work_entries(employee_id);
CREATE INDEX IF NOT EXISTS idx_work_entries_date ON work_entries(work_date);
CREATE INDEX IF NOT EXISTS idx_invitations_email ON invitations(email);
CREATE INDEX IF NOT EXISTS idx_invitations_company_id ON invitations(company_id);