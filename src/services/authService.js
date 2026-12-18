import { generateNextId } from '../utils/idGenerator.js';
import { findStateForDistrict } from '../data/indiaLocations.js';
import { nowIsoTimestamp } from '../utils/dateHelpers.js';

export function loginWithRoleAndDistrict(state, { role, district }) {
  if (!role) {
    return { ok: false, error: 'Please select a role to continue.' };
  }

  if (role === 'volunteer') {
    const volunteerUser = state.users.find((u) => u.role === 'volunteer');
    if (!volunteerUser) {
      return { ok: false, error: 'No volunteer account found.' };
    }
    return { ok: true, user: volunteerUser, state };
  }

  const cleanDistrict = String(district || '').trim();
  if (!cleanDistrict) {
    return { ok: false, error: 'Please select a district.' };
  }

  // Find existing user for this (role, district)
  const existing = state.users.find(
    (u) =>
      u.role === role &&
      u.district &&
      u.district.toLowerCase() === cleanDistrict.toLowerCase()
  );
  if (existing) {
    return { ok: true, user: existing, state };
  }

  // Each district acts as an account: auto-provision a district account if not yet seeded
  const resolvedState = findStateForDistrict(cleanDistrict);
  const now = nowIsoTimestamp();

  if (role === 'donor') {
    const id = generateNextId('DNR', state.users.filter((u) => u.role === 'donor'), 1001);
    const newUser = {
      id,
      role: 'donor',
      name: `${cleanDistrict} Community Donor`,
      email: `donor.${cleanDistrict.toLowerCase().replace(/[^a-z0-9]/g, '')}@blanketrun.org`,
      phone: '+91 98000 10000',
      state: resolvedState,
      district: cleanDistrict,
      address: `Main Road, ${cleanDistrict}, ${resolvedState}`
    };
    return {
      ok: true,
      user: newUser,
      state: { ...state, users: [...state.users, newUser] }
    };
  }

  if (role === 'centre') {
    const centreId = generateNextId('CEN', state.centres, 1001);
    const centreObj = {
      id: centreId,
      name: `${cleanDistrict} Winter Relief Centre`,
      state: resolvedState,
      district: cleanDistrict,
      address: `Relief Hub Road, ${cleanDistrict}, ${resolvedState}`,
      contactPerson: `${cleanDistrict} Centre Coordinator`,
      phone: '+91 98000 20000',
      email: `centre.${cleanDistrict.toLowerCase().replace(/[^a-z0-9]/g, '')}@blanketrun.org`,
      capacity: 500,
      operatingHours: '8:30 AM - 7:30 PM'
    };
    const newUser = {
      id: centreId,
      role: 'centre',
      centreId,
      ...centreObj
    };
    const invId = generateNextId('INV', state.inventory, 1001);
    const starterInv = {
      id: invId,
      centreId,
      centreName: centreObj.name,
      category: 'Heavy Wool Blankets',
      totalReceived: 0,
      reserved: 0,
      dispatched: 0,
      lastUpdated: now
    };
    return {
      ok: true,
      user: newUser,
      state: {
        ...state,
        users: [...state.users, newUser],
        centres: [...state.centres, centreObj],
        inventory: [...state.inventory, starterInv]
      }
    };
  }

  if (role === 'shelter') {
    const shelterId = generateNextId('SHL', state.shelters, 1001);
    const shelterObj = {
      id: shelterId,
      name: `${cleanDistrict} Winter Shelter`,
      contactPerson: `${cleanDistrict} Shelter Lead`,
      email: `shelter.${cleanDistrict.toLowerCase().replace(/[^a-z0-9]/g, '')}@blanketrun.org`,
      phone: '+91 98000 30000',
      state: resolvedState,
      district: cleanDistrict,
      address: `Community Care Avenue, ${cleanDistrict}, ${resolvedState}`,
      residentCount: 60
    };
    const newUser = {
      id: shelterId,
      role: 'shelter',
      shelterId,
      ...shelterObj
    };
    return {
      ok: true,
      user: newUser,
      state: {
        ...state,
        users: [...state.users, newUser],
        shelters: [...state.shelters, shelterObj]
      }
    };
  }

  return { ok: false, error: 'Unsupported role selected.' };
}

export function registerAccount(state, { role, district, stateName, name, contactPerson, phone, email, address, vehicleType }) {
  if (!role) return { ok: false, error: 'Please select a role.' };
  if (role !== 'volunteer' && !district) {
    return { ok: false, error: 'Please select a district.' };
  }
  const displayName = String(name || '').trim();
  if (!displayName) {
    return { ok: false, error: 'Please enter a name or organization name.' };
  }

  const resolvedState = stateName || (district ? findStateForDistrict(district) : 'Tamil Nadu');
  const now = nowIsoTimestamp();

  if (role === 'volunteer') {
    const volId = generateNextId('VOL', state.volunteers, 1001);
    const newVolunteer = {
      id: volId,
      name: displayName,
      phone: phone || '+91 97000 10000',
      email: email || `${volId.toLowerCase()}@blanketrun.org`,
      vehicleType: vehicleType || 'Compact Van',
      baseRegion: resolvedState,
      completedCount: 0,
      activeStatus: 'Active'
    };
    const newUser = {
      id: volId,
      role: 'volunteer',
      volunteerId: volId,
      name: displayName,
      email: newVolunteer.email,
      phone: newVolunteer.phone,
      vehicleType: newVolunteer.vehicleType
    };
    return {
      ok: true,
      user: newUser,
      state: {
        ...state,
        volunteers: [...state.volunteers, newVolunteer],
        users: [...state.users, newUser]
      }
    };
  }

  if (role === 'donor') {
    const id = generateNextId('DNR', state.users.filter((u) => u.role === 'donor'), 1001);
    const newUser = {
      id,
      role: 'donor',
      name: displayName,
      email: email || `${id.toLowerCase()}@blanketrun.org`,
      phone: phone || '+91 98000 10001',
      state: resolvedState,
      district,
      address: address || `${district}, ${resolvedState}`
    };
    return {
      ok: true,
      user: newUser,
      state: { ...state, users: [...state.users, newUser] }
    };
  }

  if (role === 'centre') {
    const centreId = generateNextId('CEN', state.centres, 1001);
    const centreObj = {
      id: centreId,
      name: displayName,
      state: resolvedState,
      district,
      address: address || `${district}, ${resolvedState}`,
      contactPerson: contactPerson || displayName,
      phone: phone || '+91 98000 20001',
      email: email || `${centreId.toLowerCase()}@blanketrun.org`,
      capacity: 500,
      operatingHours: '8:00 AM - 8:00 PM'
    };
    const newUser = { id: centreId, role: 'centre', centreId, ...centreObj };
    const starterInv = {
      id: generateNextId('INV', state.inventory, 1001),
      centreId,
      centreName: centreObj.name,
      category: 'Heavy Wool Blankets',
      totalReceived: 0,
      reserved: 0,
      dispatched: 0,
      lastUpdated: now
    };
    return {
      ok: true,
      user: newUser,
      state: {
        ...state,
        users: [...state.users, newUser],
        centres: [...state.centres, centreObj],
        inventory: [...state.inventory, starterInv]
      }
    };
  }

  if (role === 'shelter') {
    const shelterId = generateNextId('SHL', state.shelters, 1001);
    const shelterObj = {
      id: shelterId,
      name: displayName,
      contactPerson: contactPerson || displayName,
      email: email || `${shelterId.toLowerCase()}@blanketrun.org`,
      phone: phone || '+91 98000 30001',
      state: resolvedState,
      district,
      address: address || `${district}, ${resolvedState}`,
      residentCount: 60
    };
    const newUser = { id: shelterId, role: 'shelter', shelterId, ...shelterObj };
    return {
      ok: true,
      user: newUser,
      state: {
        ...state,
        users: [...state.users, newUser],
        shelters: [...state.shelters, shelterObj]
      }
    };
  }

  return { ok: false, error: 'Invalid role.' };
}

export function updateUserProfile(state, updatedUser) {
  const users = state.users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
  let shelters = state.shelters;
  let centres = state.centres;
  let volunteers = state.volunteers;

  if (updatedUser.role === 'shelter') {
    // Only update shelter profile for future requests; existing requests & active deliveries retain their addressSnapshot!
    shelters = state.shelters.map((s) =>
      s.id === updatedUser.id
        ? {
            ...s,
            name: updatedUser.name,
            contactPerson: updatedUser.contactPerson,
            email: updatedUser.email,
            phone: updatedUser.phone,
            state: updatedUser.state,
            district: updatedUser.district,
            address: updatedUser.address
          }
        : s
    );
  } else if (updatedUser.role === 'centre') {
    centres = state.centres.map((c) =>
      c.id === updatedUser.id
        ? {
            ...c,
            name: updatedUser.name,
            contactPerson: updatedUser.contactPerson,
            email: updatedUser.email,
            phone: updatedUser.phone,
            state: updatedUser.state,
            district: updatedUser.district,
            address: updatedUser.address
          }
        : c
    );
  } else if (updatedUser.role === 'volunteer') {
    volunteers = state.volunteers.map((v) =>
      v.id === updatedUser.id
        ? {
            ...v,
            name: updatedUser.name,
            email: updatedUser.email,
            phone: updatedUser.phone,
            vehicleType: updatedUser.vehicleType
          }
        : v
    );
  }

  return {
    ...state,
    users,
    shelters,
    centres,
    volunteers
  };
}
