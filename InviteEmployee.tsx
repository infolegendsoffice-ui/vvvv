import React, { useState } from 'react';
import { UserPlus, Mail, Copy, Check } from 'lucide-react';
import { createInvitation } from '../lib/supabase';
import { User } from '../types';

interface InviteEmployeeProps {
  user: User;
  company: any;
}

export const InviteEmployee: React.FC<InviteEmployeeProps> = ({ user, company }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [invitationLink, setInvitationLink] = useState('');
  const [copied, setCopied] = useState(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.company_id) return;

    setLoading(true);
    setError('');

    try {
      const { data, error } = await createInvitation(user.company_id, email, user.id);
      if (error) throw error;

      if (data) {
        const baseUrl = window.location.origin;
        const link = `${baseUrl}?invitation=${data.id}`;
        setInvitationLink(link);
        setEmail('');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(invitationLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      {/* Invite Form */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center mb-4">
          <UserPlus className="w-5 h-5 text-blue-600 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900">Pakviesti darbuotoją</h2>
        </div>
        
        <p className="text-gray-600 mb-6">
          Išsiųskite kvietimą darbuotojui prisijungti prie jūsų įmonės. 
          Kvietimas galioja 7 dienas.
        </p>

        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Darbuotojo el. paštas
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="darbuotojas@email.com"
              />
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Siunčiama...' : 'Sukurti kvietimą'}
          </button>
        </form>
      </div>

      {/* Invitation Link */}
      {invitationLink && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Kvietimo nuoroda sukurta!</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kvietimo nuoroda:
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={invitationLink}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                />
                <button
                  onClick={copyToClipboard}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-green-600 mr-1" />
                      <span className="text-green-600 text-sm">Nukopijuota!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-1" />
                      <span className="text-sm">Kopijuoti</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Kaip naudoti kvietimą:</h4>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>Nukopijuokite kvietimo nuorodą</li>
                <li>Išsiųskite ją darbuotojui el. paštu arba kitu būdu</li>
                <li>Darbuotojas paspaudęs nuorodą galės registruotis sistemoje</li>
                <li>Po registracijos jis automatiškai prisijungs prie jūsų įmonės</li>
              </ol>
            </div>

            <div className="text-sm text-gray-600">
              <p>⚠️ Kvietimas galioja 7 dienas nuo sukūrimo momento.</p>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Darbuotojų valdymas</h3>
        
        <div className="space-y-4 text-sm text-gray-600">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-blue-600 font-medium text-xs">1</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">Sukurkite kvietimą</p>
              <p>Įveskite darbuotojo el. paštą ir sukurkite kvietimo nuorodą.</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-blue-600 font-medium text-xs">2</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">Išsiųskite kvietimą</p>
              <p>Pasidalinkite nuoroda su darbuotoju el. paštu arba kitu būdu.</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-blue-600 font-medium text-xs">3</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">Darbuotojas registruojasi</p>
              <p>Darbuotojas paspaudęs nuorodą galės sukurti paskyrą ir prisijungti prie jūsų įmonės.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};