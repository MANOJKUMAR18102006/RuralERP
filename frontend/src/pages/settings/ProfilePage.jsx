import { useState } from 'react';
import { User, Lock, Save } from 'lucide-react';
import { useAuth, ROLE_LABELS } from '../../context/AuthContext';
import api from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { FormInput } from '../../components/common/FormInput';
import { PrimaryButton } from '../../components/common/PrimaryButton';

export function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [craftType, setCraftType] = useState(user?.artisanProfile?.craftType || '');
  const [villageUnit, setVillageUnit] = useState(user?.artisanProfile?.villageUnit || '');
  const [experienceYears, setExperienceYears] = useState(
    user?.artisanProfile?.experienceYears ?? 0
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', {
        name,
        phone,
        ...(user?.role === 'ARTISAN' && { craftType, villageUnit, experienceYears }),
      });
      updateUserState(res.data.user);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    setSavingPw(true);
    try {
      const res = await api.put('/auth/change-password', { currentPassword, newPassword });
      setPwMsg(res.data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPwErr(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal information, cluster role, and account password."
        breadcrumb="Account / Profile"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile Details */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card"
        >
          <div className="mb-5 flex items-center gap-2.5">
            <User className="h-5 w-5 text-forest-700" />
            <h2 className="text-base font-semibold text-charcoal">Personal Information</h2>
          </div>

          {profileMsg && (
            <div className="mb-4 rounded-lg border border-forest-200 bg-forest-50 px-3 py-2 text-sm text-forest-800">
              {profileMsg}
            </div>
          )}
          {profileErr && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {profileErr}
            </div>
          )}

          <div className="space-y-4">
            <FormInput
              id="profile-name"
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <FormInput
              id="profile-phone"
              label="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-charcoal">Email</label>
                <input
                  type="text"
                  value={user?.email || ''}
                  disabled
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm text-charcoal-muted"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-charcoal">Role</label>
                <input
                  type="text"
                  value={ROLE_LABELS[user?.role] || user?.role || ''}
                  disabled
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm text-charcoal-muted"
                />
              </div>
            </div>

            {user?.role === 'ARTISAN' && (
              <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
                <FormInput
                  id="craftType"
                  label="Craft Type"
                  value={craftType}
                  onChange={(e) => setCraftType(e.target.value)}
                />
                <FormInput
                  id="villageUnit"
                  label="Village Unit"
                  value={villageUnit}
                  onChange={(e) => setVillageUnit(e.target.value)}
                />
                <FormInput
                  id="experienceYears"
                  label="Experience (Yrs)"
                  type="number"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
              </div>
            )}

            <PrimaryButton type="submit" icon={Save} loading={savingProfile}>
              Save Profile
            </PrimaryButton>
          </div>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-card"
        >
          <div className="mb-5 flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-forest-700" />
            <h2 className="text-base font-semibold text-charcoal">Change Password</h2>
          </div>

          {pwMsg && (
            <div className="mb-4 rounded-lg border border-forest-200 bg-forest-50 px-3 py-2 text-sm text-forest-800">
              {pwMsg}
            </div>
          )}
          {pwErr && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {pwErr}
            </div>
          )}

          <div className="space-y-4">
            <FormInput
              id="currentPassword"
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            <FormInput
              id="newPassword"
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 6 characters"
              required
            />
            <PrimaryButton type="submit" icon={Lock} loading={savingPw}>
              Update Password
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
