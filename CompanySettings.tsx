import React, { useState } from 'react';
import { Settings, Save, Briefcase } from 'lucide-react';
import { updateCompanySettings } from '../lib/supabase';

interface CompanySettingsProps {
  company: any;
  onUpdate: () => void;
}

export const CompanySettings: React.FC<CompanySettingsProps> = ({ company, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [requiresWorkObjects, setRequiresWorkObjects] = useState(company?.requires_work_objects || false);

  const handleSave = async () => {
    if (!company?.id) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { error } = await updateCompanySettings(company.id, {
        requires_work_objects: requiresWorkObjects
      });

      if (error) throw error;

      setSuccess('Nustatymai išsaugoti sėkmingai!');
      onUpdate();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center">
          <Settings className="w-5 h-5 text-gray-600 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900">Įmonės nustatymai</h2>
        </div>
        <p className="text-gray-600 mt-1">Konfigūruokite, kaip veiks jūsų įmonės darbo valandų sistema</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Work Objects Setting */}
        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <Briefcase className="w-5 h-5 text-blue-600 mt-1" />
            <div className="flex-1">
              <h3 className="text-base font-medium text-gray-900 mb-2">Darbo objektai</h3>
              <p className="text-sm text-gray-600 mb-4">
                Nustatykite, ar darbuotojai turi nurodyti darbo objektą (projektą) suvedant valandas.
              </p>
              
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="work_objects"
                    checked={!requiresWorkObjects}
                    onChange={() => setRequiresWorkObjects(false)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-3 text-sm text-gray-700">
                    <strong>Neprivaloma</strong> - darbuotojai gali, bet neprivalo nurodyti objekto
                  </span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="work_objects"
                    checked={requiresWorkObjects}
                    onChange={() => setRequiresWorkObjects(true)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-3 text-sm text-gray-700">
                    <strong>Privaloma</strong> - darbuotojai privalo nurodyti darbo objektą
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Current Status */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Dabartiniai nustatymai:</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p>• Darbo objektai: {company?.requires_work_objects ? 'Privalomi' : 'Neprivalomi'}</p>
            <p>• Prenumerata: {company?.subscription_active ? 'Aktyvi' : 'Neaktyvi'}</p>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 text-sm">{success}</p>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={loading}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Išsaugoma...' : 'Išsaugoti nustatymus'}
          </button>
        </div>
      </div>
    </div>
  );
};