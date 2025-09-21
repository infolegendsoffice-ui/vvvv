import React, { useState, useEffect } from 'react';
import { Users, Clock, Settings, UserPlus, CreditCard } from 'lucide-react';
import { MonthlyReport } from './MonthlyReport';
import { CompanySettings } from './CompanySettings';
import { InviteEmployee } from './InviteEmployee';
import { getWorkEntries } from '../lib/supabase';
import { User, WorkEntry } from '../types';

interface ManagerDashboardProps {
  user: User;
  company: any;
}

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ user, company }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [workEntries, setWorkEntries] = useState<WorkEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  useEffect(() => {
    loadWorkEntries();
  }, [selectedMonth]);

  const loadWorkEntries = async () => {
    if (!user.company_id) return;
    
    setLoading(true);
    const { data, error } = await getWorkEntries(user.company_id, selectedMonth);
    if (!error && data) {
      setWorkEntries(data);
    }
    setLoading(false);
  };

  const totalHours = workEntries.reduce((sum, entry) => sum + entry.hours, 0);
  const uniqueEmployees = new Set(workEntries.map(entry => entry.employee_id)).size;
  const averageHoursPerEmployee = uniqueEmployees > 0 ? totalHours / uniqueEmployees : 0;

  const tabs = [
    { id: 'overview', label: 'Apžvalga', icon: Clock },
    { id: 'report', label: 'Ataskaita', icon: Users },
    { id: 'invite', label: 'Pakviesti', icon: UserPlus },
    { id: 'settings', label: 'Nustatymai', icon: Settings },
    { id: 'billing', label: 'Mokėjimai', icon: CreditCard }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Vadovo valdymo skydas</h1>
              <p className="text-gray-600 mt-1">
                {company?.name} | Sveiki, {user.full_name}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                company?.subscription_active 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {company?.subscription_active ? 'Aktyvus' : 'Neaktyvus'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-1 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Clock className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Bendros valandos</p>
                    <p className="text-2xl font-bold text-gray-900">{totalHours.toFixed(1)}h</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Aktyvūs darbuotojai</p>
                    <p className="text-2xl font-bold text-gray-900">{uniqueEmployees}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Clock className="w-8 h-8 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Vidutiniškai/darbuotojas</p>
                    <p className="text-2xl font-bold text-gray-900">{averageHoursPerEmployee.toFixed(1)}h</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CreditCard className="w-8 h-8 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Mėnesio kaina</p>
                    <p className="text-2xl font-bold text-gray-900">100€</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Month selector */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Mėnesio statistika</h2>
                <div className="flex items-center space-x-4">
                  <label className="text-sm font-medium text-gray-700">Mėnuo:</label>
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-600 mt-2">Kraunama...</p>
                </div>
              ) : (
                <p className="text-gray-600">
                  {selectedMonth} mėnesį darbuotojai suvedė {totalHours.toFixed(1)} valandų.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'report' && (
          <MonthlyReport
            company={company}
            workEntries={workEntries}
            loading={loading}
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
          />
        )}

        {activeTab === 'invite' && (
          <InviteEmployee user={user} company={company} />
        )}

        {activeTab === 'settings' && (
          <CompanySettings company={company} onUpdate={loadWorkEntries} />
        )}

        {activeTab === 'billing' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Mokėjimų valdymas</h2>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">Prenumeratos planas</h3>
                <p className="text-blue-800 mb-4">
                  Įmonės prenumerata: <strong>100€ per mėnesį</strong>
                </p>
                <p className="text-sm text-blue-700 mb-4">
                  Jūsų prenumerata yra {company?.subscription_active ? 'aktyvi' : 'neaktyvi'}.
                  {!company?.subscription_active && ' Norėdami naudotis sistema, turite apmokėti prenumeratą.'}
                </p>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  {company?.subscription_active ? 'Valdyti prenumeratą' : 'Apmokėti prenumeratą'}
                </button>
              </div>
              
              <div className="text-sm text-gray-600">
                <p>• Darbuotojai nemoka už sistemos naudojimą</p>
                <p>• Jei prenumerata neapmokėta, sistema neveiks</p>
                <p>• Mokėjimai apdorojami saugiai per Stripe</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};