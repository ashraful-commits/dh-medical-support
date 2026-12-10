import { User } from '@/lib/models';

const providerRoles = {
  doctor: 'doctor',
  pharmacy: 'pharmacy',
  bloodbank: 'bloodbank',
};

export async function linkProviderAccount(type, value) {
  const role = providerRoles[type];
  if (!role) return { error: 'Invalid provider type.' };
  const email = String(value.accountEmail || '').trim().toLowerCase();
  if (!email) return { value: { ...value, ownerUserId: null } };

  const owner = await User.findOne({ email, role, active: { $ne: false } }).select('_id').lean();
  if (!owner) {
    return { error: `No active ${role} account matches ${email}. Create the account and assign its role in Admin → Users first.` };
  }
  return { value: { ...value, ownerUserId: owner._id } };
}
