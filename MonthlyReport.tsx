import React, { useState } from 'react';
import { Download, Filter, Calendar, Users, Clock } from 'lucide-react';
import { WorkEntry } from '../types';

interface MonthlyReportProps {
  company: any;
  workEntries: WorkEntry[];
  loading: boolean;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
}

export const MonthlyReport: React.FC<MonthlyReportProps> = ({
  company,
  workEntries,
  loading,
  selectedMonth,
  onMonthChange
}) => {
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedObject, setSelectedObject] = useState('');

  // Get unique employees and objects for filtering
  const employees = Array.from(new Set(workEntries.map(entry => entry.employee?.full_name || 'Unknown')));
  const workObjects = Array.from(new Set(workEntries.map(entry => entry.work_object).filter(Boolean)));

  // Filter entries based on selected filters
  const filteredEntries = workEntries.filter(entry => {
    if (selectedEmployee && entry.employee?.full_name !== selectedEmployee) return false;
    if (selectedObject && entry.work_object !== selectedObject) return false;
    return true;
  });

  // Group entries by employee
  const entriesByEmployee = filteredEntries.reduce((acc, entry) => {
    const employeeName = entry.employee?.full_name || 'Unknown';
    if (!acc[employeeName]) {
      acc[employeeName] = [];
    }
    acc[employeeName].push(entry);
    return acc;
  }, {} as Record<string, WorkEntry[]>);

  const totalHours = filteredEntries.reduce((sum, entry) => sum + entry.hours, 0);

  const exportToCSV = () => {
    const headers = ['Data', 'Darbuotojas', 'Valandos'];
    if (company?.requires_work_objects) {
      headers.push('Objektas');
    }
    headers.push('Pastabos');

    const csvContent = [
      headers.join(','),
      ...filteredEntries.map(entry => {
        const row = [
          new Date(entry.work_date).toLocaleDateString('lt-LT'),
          entry.employee?.full_name || 'Unknown',
          entry.hours.toString()
        ];
        if (company?.requires_work_objects) {
          row.push(entry.work_object || '');
        }
        row.push(entry.notes || '');
        return row.map(field => `"${field}"`).join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `darbo-valandos-${selectedMonth}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header with filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Mėnesio ataskaita</h2>
            <div className="flex items-center text-sm text-gray-600 space-x-4">
              <span className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                {selectedMonth}
              </span>
              <span className="flex items-center">
                <Users className="w-4 h-4 mr-1" />
                {Object.keys(entriesByEmployee).length} darbuotojai
              </span>
              <span className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                {totalHours.toFixed(1)}h iš viso
              </span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={exportToCSV}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Eksportuoti CSV
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mėnuo</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Darbuotojas</label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Visi darbuotojai</option>
              {employees.map(employee => (
                <option key={employee} value={employee}>{employee}</option>
              ))}
            </select>
          </div>

          {company?.requires_work_objects && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Objektas</label>
              <select
                value={selectedObject}
                onChange={(e) => setSelectedObject(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Visi objektai</option>
                {workObjects.map(obj => (
                  <option key={obj} value={obj}>{obj}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-end">
            <button
              onClick={() => {
                setSelectedEmployee('');
                setSelectedObject('');
              }}
              className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            >
              <Filter className="w-4 h-4 mr-2" />
              Išvalyti filtrus
            </button>
          </div>
        </div>
      </div>

      {/* Report table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Kraunama...</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Nėra duomenų pagal pasirinktus filtrus</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Darbuotojas
                  </th>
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
                {Object.entries(entriesByEmployee).map(([employeeName, entries]) => (
                  <React.Fragment key={employeeName}>
                    {/* Employee summary row */}
                    <tr className="bg-blue-50">
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-blue-900">
                        {employeeName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-700">
                        {entries.length} įrašai
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-blue-900">
                        {entries.reduce((sum, entry) => sum + entry.hours, 0).toFixed(1)}h
                      </td>
                      {company?.requires_work_objects && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-700">
                          {Array.from(new Set(entries.map(e => e.work_object).filter(Boolean))).join(', ') || '-'}
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-700">
                        Iš viso
                      </td>
                    </tr>
                    {/* Individual entries */}
                    {entries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {/* Empty for individual entries */}
                        </td>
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
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};