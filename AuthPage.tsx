import React, { useState, useEffect } from 'react';
import { Building2, Users, Clock, Shield } from 'lucide-react';
import { signUp, signIn, createCompany, getInvitation, acceptInvitation } from '../lib/supabase';
import { AuthFormData } from '../types';

interface AuthPageProps {
  onAuthSuccess: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [invitation, setInvitation] = useState<any>(null);
  const [formData, setFormData] = useState<AuthFormData>({
    email: '',
    password: '',
    full_name: '',
    role: 'manager',
    company_name: ''
  });

  useEffect(() => {
    // Check for invitation in URL
    const urlParams = new URLSearchParams(window.location.search);
    const invitationId = urlParams.get('invitation');
    
    if (invitationId) {
      loadInvitation(invitationId);
    }
  }, []);

  const loadInvitation = async (invitationId: string) => {
    const { data, error } = await getInvitation(invitationId);
    if (!error && data) {
      setInvitation(data);
      setFormData(prev => ({
        ...prev,
        role: 'employee',
        invitation_id: invitationId
      }));
      setIsLogin(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const { error } = await signIn(formData.email, formData.password);
        if (error) throw error;
      } else {
        // Sign up
        const metadata = {
          full_name: formData.full_name,
          role: formData.role
        };

        const { data, error } = await signUp(formData.email, formData.password, metadata);
        if (error) throw error;

        if (data.user) {
          // If manager, create company
          if (formData.role === 'manager' && formData.company_name) {
            const { error: companyError } = await createCompany(formData.company_name, data.user.id);
            if (companyError) throw companyError;
          }

          // If employee with invitation, accept it
          if (formData.role === 'employee' && formData.invitation_id) {
            const { error: invError } = await acceptInvitation(formData.invitation_id, data.user.id);
            if (invError) throw invError;
          }
        }
      }

      onAuthSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Features */}
        <div className="hidden lg:block space-y-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-2xl mb-4">
              <Clock className="w-8 h-8" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Darbo Valandų Apskaita
            </h1>
            <p className="text-xl text-gray-600">
              Profesionali sistema darbo laiko valdymui
            </p>
          </div>

          <div className="grid gap-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Kelios įmonės</h3>
                <p className="text-gray-600">Kiekviena įmonė turi savo duomenis ir vadovą</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Komandos valdymas</h3>
                <p className="text-gray-600">Pakvieskite darbuotojus ir valdykite jų valandas</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Saugūs duomenys</h3>
                <p className="text-gray-600">Kiekviena įmonė mato tik savo informaciją</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Auth form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {invitation && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800">
                Jūs buvote pakviesti prisijungti prie įmonės: <strong>{invitation.company.name}</strong>
              </p>
            </div>
          )}

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              {isLogin ? 'Prisijungimas' : 'Registracija'}
            </h2>
            <p className="text-gray-600 mt-2">
              {isLogin ? 'Prisijunkite prie savo paskyros' : 'Sukurkite naują paskyrą'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vardas ir pavardė
                </label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Įveskite vardą ir pavardę"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                El. paštas
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="jusu@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slaptažodis
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Įveskite slaptažodį"
              />
            </div>

            {!isLogin && !invitation && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rolė
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as 'manager' | 'employee' }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="manager">Vadovas</option>
                    <option value="employee">Darbuotojas</option>
                  </select>
                </div>

                {formData.role === 'manager' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Įmonės pavadinimas
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.company_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Įveskite įmonės pavadinimą"
                    />
                  </div>
                )}
              </>
            )}

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Palaukite...' : (isLogin ? 'Prisijungti' : 'Registruotis')}
            </button>
          </form>

          {!invitation && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {isLogin ? 'Neturite paskyros? Registruokitės' : 'Jau turite paskyrą? Prisijunkite'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};