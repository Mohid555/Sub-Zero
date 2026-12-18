import { INITIAL_USERS } from '../data/mockUsers.js';
import { INITIAL_COLLECTION_CENTRES } from '../data/mockCollectionCentres.js';
import { INITIAL_SHELTERS } from '../data/mockShelters.js';
import { INITIAL_VOLUNTEERS } from '../data/mockVolunteers.js';
import { INITIAL_DONATIONS } from '../data/mockDonations.js';
import { INITIAL_INVENTORY, INITIAL_INVENTORY_HISTORY } from '../data/mockInventory.js';
import { INITIAL_REQUESTS } from '../data/mockRequests.js';
import { INITIAL_DELIVERIES } from '../data/mockDeliveries.js';
import { INITIAL_NOTIFICATIONS } from '../data/mockNotifications.js';

export const STORAGE_KEYS = {
  USERS: 'br_users',
  CENTRES: 'br_centres',
  SHELTERS: 'br_shelters',
  VOLUNTEERS: 'br_volunteers',
  DONATIONS: 'br_donations',
  INVENTORY: 'br_inventory',
  INVENTORY_HISTORY: 'br_inventory_history',
  REQUESTS: 'br_requests',
  DELIVERIES: 'br_deliveries',
  NOTIFICATIONS: 'br_notifications',
  AUTH_USER: 'br_auth_user',
  INITIALIZED: 'br_initialized_v1'
};

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function getSeedData() {
  return {
    users: clone(INITIAL_USERS),
    centres: clone(INITIAL_COLLECTION_CENTRES),
    shelters: clone(INITIAL_SHELTERS),
    volunteers: clone(INITIAL_VOLUNTEERS),
    donations: clone(INITIAL_DONATIONS),
    inventory: clone(INITIAL_INVENTORY),
    inventoryHistory: clone(INITIAL_INVENTORY_HISTORY),
    requests: clone(INITIAL_REQUESTS),
    deliveries: clone(INITIAL_DELIVERIES),
    notifications: clone(INITIAL_NOTIFICATIONS)
  };
}

export function readKey(key, fallback) {
  const storage = getStorage();
  if (!storage) return clone(fallback);
  try {
    const raw = storage.getItem(key);
    if (!raw) return clone(fallback);
    return JSON.parse(raw);
  } catch {
    return clone(fallback);
  }
}

export function writeKey(key, value) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function initializeStore() {
  const storage = getStorage();
  const seed = getSeedData();
  if (!storage) return seed;

  const isInit = storage.getItem(STORAGE_KEYS.INITIALIZED);
  if (!isInit) {
    writeKey(STORAGE_KEYS.USERS, seed.users);
    writeKey(STORAGE_KEYS.CENTRES, seed.centres);
    writeKey(STORAGE_KEYS.SHELTERS, seed.shelters);
    writeKey(STORAGE_KEYS.VOLUNTEERS, seed.volunteers);
    writeKey(STORAGE_KEYS.DONATIONS, seed.donations);
    writeKey(STORAGE_KEYS.INVENTORY, seed.inventory);
    writeKey(STORAGE_KEYS.INVENTORY_HISTORY, seed.inventoryHistory);
    writeKey(STORAGE_KEYS.REQUESTS, seed.requests);
    writeKey(STORAGE_KEYS.DELIVERIES, seed.deliveries);
    writeKey(STORAGE_KEYS.NOTIFICATIONS, seed.notifications);
    storage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return seed;
  }

  return {
    users: readKey(STORAGE_KEYS.USERS, seed.users),
    centres: readKey(STORAGE_KEYS.CENTRES, seed.centres),
    shelters: readKey(STORAGE_KEYS.SHELTERS, seed.shelters),
    volunteers: readKey(STORAGE_KEYS.VOLUNTEERS, seed.volunteers),
    donations: readKey(STORAGE_KEYS.DONATIONS, seed.donations),
    inventory: readKey(STORAGE_KEYS.INVENTORY, seed.inventory),
    inventoryHistory: readKey(STORAGE_KEYS.INVENTORY_HISTORY, seed.inventoryHistory),
    requests: readKey(STORAGE_KEYS.REQUESTS, seed.requests),
    deliveries: readKey(STORAGE_KEYS.DELIVERIES, seed.deliveries),
    notifications: readKey(STORAGE_KEYS.NOTIFICATIONS, seed.notifications)
  };
}

export function saveAllState(state) {
  writeKey(STORAGE_KEYS.USERS, state.users);
  writeKey(STORAGE_KEYS.CENTRES, state.centres);
  writeKey(STORAGE_KEYS.SHELTERS, state.shelters);
  writeKey(STORAGE_KEYS.VOLUNTEERS, state.volunteers);
  writeKey(STORAGE_KEYS.DONATIONS, state.donations);
  writeKey(STORAGE_KEYS.INVENTORY, state.inventory);
  writeKey(STORAGE_KEYS.INVENTORY_HISTORY, state.inventoryHistory);
  writeKey(STORAGE_KEYS.REQUESTS, state.requests);
  writeKey(STORAGE_KEYS.DELIVERIES, state.deliveries);
  writeKey(STORAGE_KEYS.NOTIFICATIONS, state.notifications);
}

export function resetAllStoreData() {
  const storage = getStorage();
  const seed = getSeedData();
  if (storage) {
    storage.removeItem(STORAGE_KEYS.INITIALIZED);
    storage.removeItem(STORAGE_KEYS.AUTH_USER);
  }
  writeKey(STORAGE_KEYS.USERS, seed.users);
  writeKey(STORAGE_KEYS.CENTRES, seed.centres);
  writeKey(STORAGE_KEYS.SHELTERS, seed.shelters);
  writeKey(STORAGE_KEYS.VOLUNTEERS, seed.volunteers);
  writeKey(STORAGE_KEYS.DONATIONS, seed.donations);
  writeKey(STORAGE_KEYS.INVENTORY, seed.inventory);
  writeKey(STORAGE_KEYS.INVENTORY_HISTORY, seed.inventoryHistory);
  writeKey(STORAGE_KEYS.REQUESTS, seed.requests);
  writeKey(STORAGE_KEYS.DELIVERIES, seed.deliveries);
  writeKey(STORAGE_KEYS.NOTIFICATIONS, seed.notifications);
  if (storage) {
    storage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }
  return seed;
}

export function getSavedAuthUser() {
  return readKey(STORAGE_KEYS.AUTH_USER, null);
}

export function saveAuthUser(user) {
  const storage = getStorage();
  if (!storage) return;
  if (!user) {
    storage.removeItem(STORAGE_KEYS.AUTH_USER);
  } else {
    writeKey(STORAGE_KEYS.AUTH_USER, user);
  }
}
