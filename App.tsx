import React, { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import { AuthPage } from './components/AuthPage';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { ManagerDashboard } from './components/ManagerDashboard';
import { useAuth } from './hooks/useAuth';
import { signOut, getUserProfile } from './lib/supabase';

function App() {
  const { user, loading } = useAuth();
  const [company, setCompany] = useState<any>(null);
  const [loadingCompany, setLoadingCompany] = useState(false);

  useEffect(() => {
    if (user) {
      loadCompanyData();
    }
  }, [user]);

  const loadCompanyData = async () => {
    if (!user?.id) return;
    
    setLoadingCompany(true);
    const { data, error } = await getUserProfile(user.id);
    if (!error && data?.company) {
      setCompany(data.company);
    }
    setLoadingCompany(false);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const handleAuthSuccess = () => {
    // Auth state will be updated by useAuth hook
  };

  if (loading || loadingCompany) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Kraunama...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  // Check if user needs to be assigned to a company
  if (!user.company_id) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Laukiama pakvietimo</h2>
          <p className="text-gray-600 mb-6">
            Jūsų paskyra sukurta, bet dar nesate priskirti prie jokios įmonės. 
            Susisiekite su savo vadovu, kad gautumėte kvietimą.
          </p>
          <button
            onClick={handleSignOut}
            className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Atsijungti
          </button>
        </div>
      </div>
    );
  }

  // Check subscription status
  if (!company?.subscription_active) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <h2 className="text-xl font-bold text-red-900 mb-4">Prenumerata neaktyvi</h2>
          <p className="text-gray-600 mb-6">
            Jūsų įmonės prenumerata yra neaktyvi. Norėdami naudotis sistema, 
            vadovas turi apmokėti 100€ mėnesio prenumeratą.
          </p>
          <button
            onClick={handleSignOut}
            className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Atsijungti
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top navigation */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Darbo Valandų Apskaita</h1>
            </div>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Atsijungti
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      {user.role === 'manager' ? (
        <ManagerDashboard user={user} company={company} />
      ) : (
        <EmployeeDashboard user={user} company={company} />
      )}
    </div>
  );
}

export default App;