import React, { useState, useEffect } from 'react';
import { Clock, Plus, Calendar, FileText } from 'lucide-react';
import { WorkEntryForm } from './WorkEntryForm';
import { getWorkEntries } from '../lib/supabase';
import { User, WorkEntry } from '../types';

interface EmployeeDashboardProps {
  user: User;
  company: any;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ user, company }) => {
  const [showForm, setShowForm] = useState(false);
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
      // Filter only current user's entries
      const userEntries = data.filter(entry => entry.employee_id === user.id);
      setWorkEntries(userEntries);
    }
    setLoading(false);
  };

  const handleEntryAdded = () => {
    setShowForm(false);
    loadWorkEntries();
  };

  const totalHours = workEntries.reduce((sum, entry) => sum + entry.hours, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Darbuotojo valdymo skydas</h1>
              <p className="text-gray-600 mt-1">
                Sveiki, {user.full_name} | {company?.name}
              </p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Pridėti valandas
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Šio mėnesio valandos</p>
                <p className="text-2xl font-bold text-gray-900">{totalHours.toFixed(1)}h</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="w-8 h-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Darbo dienų</p>
                <p className="text-2xl font-bold text-gray-900">{workEntries.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="w-8 h-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Vidutiniškai per dieną</p>
                <p className="text-2xl font-bold text-gray-900">
                  {workEntries.length > 0 ? (totalHours / workEntries.length).toFixed(1) : '0'}h
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Month selector and entries */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Darbo valandų įrašai</h2>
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
          </div>

          <div className="p-6">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Kraunama...</p>
              </div>
            ) : workEntries.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Šiam mėnesiui nėra įrašų</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                >
                  Pridėti pirmą įrašą
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Data
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Valandos
                      </th>
                      {company?.requires_work_objects && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Objektas
                        </th>
                      )}
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Pastabos
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {workEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(entry.work_date).toLocaleDateString('lt-LT')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {entry.hours}h
                        </td>
                        {company?.requires_work_objects && (
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {entry.work_object || '-'}
                          </td>
                        )}
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {entry.notes || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Work Entry Form Modal */}
      {showForm && (
        <WorkEntryForm
          user={user}
          company={company}
          onClose={() => setShowForm(false)}
          onSuccess={handleEntryAdded}
        />
      )}
    </div>
  );
};