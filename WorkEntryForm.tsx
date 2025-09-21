import React, { useState } from 'react';
import { X, Clock, Calendar, FileText, Briefcase } from 'lucide-react';
import { createWorkEntry } from '../lib/supabase';
import { User } from '../types';

interface WorkEntryFormProps {
  user: User;
  company: any;
  onClose: () => void;
  onSuccess: () => void;
}

export const WorkEntryForm: React.FC<WorkEntryFormProps> = ({
  user,
  company,
  onClose,
  onSuccess
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    work_date: new Date().toISOString().split('T')[0],
    hours: '',
    work_object: '',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.company_id) return;

    setLoading(true);
    setError('');

    try {
      const entry = {
        employee_id: user.id,
        company_id: user.company_id,
        work_date: formData.work_date,
        hours: parseFloat(formData.hours),
        work_object: formData.work_object || undefined,
        notes: formData.notes || undefined
      };

      const { error } = await createWorkEntry(entry);
      if (error) throw error;

      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Pridėti darbo valandas</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 mr-2" />
              Data
            </label>
            <input
              type="date"
              required
              value={formData.work_date}
              onChange={(e) => setFormData(prev => ({ ...prev, work_date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 mr-2" />
              Valandų skaičius
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              required
              value={formData.hours}
              onChange={(e) => setFormData(prev => ({ ...prev, hours: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="8.0"
            />
          </div>

          {company?.requires_work_objects && (
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <Briefcase className="w-4 h-4 mr-2" />
                Darbo objektas {company.requires_work_objects && <span className="text-red-500 ml-1">*</span>}
              </label>
              <input
                type="text"
                required={company.requires_work_objects}
                value={formData.work_object}
                onChange={(e) => setFormData(prev => ({ ...prev, work_object: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Projekto pavadinimas arba objekto kodas"
              />
            </div>
          )}

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4 mr-2" />
              Pastabos (neprivaloma)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Papildoma informacija apie atliktą darbą..."
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Atšaukti
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Išsaugoma...' : 'Išsaugoti'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};