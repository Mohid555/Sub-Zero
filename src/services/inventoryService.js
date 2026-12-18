import { generateNextId } from '../utils/idGenerator.js';
import { nowIsoTimestamp } from '../utils/dateHelpers.js';

export function getAvailableStock(record) {
  if (!record) return 0;
  return Math.max(0, (record.totalReceived || 0) - (record.reserved || 0) - (record.dispatched || 0));
}

export function getCentreInventorySummary(inventory = [], centreId) {
  const records = centreId
    ? inventory.filter((item) => item.centreId === centreId)
    : inventory;

  const totalReceived = records.reduce((sum, r) => sum + (r.totalReceived || 0), 0);
  const reserved = records.reduce((sum, r) => sum + (r.reserved || 0), 0);
  const dispatched = records.reduce((sum, r) => sum + (r.dispatched || 0), 0);
  const available = Math.max(0, totalReceived - reserved - dispatched);

  return { totalReceived, reserved, dispatched, available, records };
}

export function increaseStockOnDonationConfirm(state, { centreId, centreName, quantity, referenceId, donorDistrict }) {
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, error: 'Donation quantity must be greater than zero.' };
  }

  const now = nowIsoTimestamp();
  let updatedInventory = [...state.inventory];
  let targetRecord = updatedInventory.find((item) => item.centreId === centreId);

  if (!targetRecord) {
    targetRecord = {
      id: generateNextId('INV', updatedInventory, 1001),
      centreId,
      centreName: centreName || 'Regional Collection Centre',
      category: 'Heavy Wool Blankets',
      totalReceived: qty,
      reserved: 0,
      dispatched: 0,
      lastUpdated: now
    };
    updatedInventory = [targetRecord, ...updatedInventory];
  } else {
    updatedInventory = updatedInventory.map((item) =>
      item.id === targetRecord.id
        ? { ...item, totalReceived: item.totalReceived + qty, lastUpdated: now }
        : item
    );
  }

  const historyEntry = {
    id: generateNextId('INH', state.inventoryHistory, 1001),
    centreId,
    inventoryId: targetRecord.id,
    action: 'Donation Confirmed',
    referenceId,
    quantityChange: qty,
    note: `Receipt confirmed from ${donorDistrict} District (${referenceId})`,
    timestamp: now
  };

  return {
    ok: true,
    state: {
      ...state,
      inventory: updatedInventory,
      inventoryHistory: [historyEntry, ...state.inventoryHistory]
    }
  };
}

export function reserveStockForAllocation(state, { centreId, quantity, referenceId, shelterName }) {
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, error: 'Allocation quantity must be greater than zero.' };
  }

  const summary = getCentreInventorySummary(state.inventory, centreId);
  if (qty > summary.available) {
    return {
      ok: false,
      error: `Cannot allocate ${qty} blankets. Only ${summary.available} available in stock.`
    };
  }

  const now = nowIsoTimestamp();
  let remainingToReserve = qty;
  let primaryInvId = null;

  const updatedInventory = state.inventory.map((item) => {
    if (item.centreId !== centreId || remainingToReserve <= 0) return item;
    const avail = getAvailableStock(item);
    if (avail <= 0) return item;
    const take = Math.min(avail, remainingToReserve);
    remainingToReserve -= take;
    if (!primaryInvId) primaryInvId = item.id;
    return {
      ...item,
      reserved: item.reserved + take,
      lastUpdated: now
    };
  });

  const historyEntry = {
    id: generateNextId('INH', state.inventoryHistory, 1001),
    centreId,
    inventoryId: primaryInvId || 'INV-1001',
    action: 'Blankets Allocated',
    referenceId,
    quantityChange: -qty,
    note: `Reserved ${qty} blankets for ${shelterName} (${referenceId})`,
    timestamp: now
  };

  return {
    ok: true,
    state: {
      ...state,
      inventory: updatedInventory,
      inventoryHistory: [historyEntry, ...state.inventoryHistory]
    }
  };
}

export function dispatchReservedStock(state, { centreId, quantity, referenceId, shelterName }) {
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, error: 'Dispatch quantity must be positive.' };
  }

  const now = nowIsoTimestamp();
  let remainingToDispatch = qty;
  let primaryInvId = null;

  const updatedInventory = state.inventory.map((item) => {
    if (item.centreId !== centreId || remainingToDispatch <= 0) return item;
    const canShift = Math.min(item.reserved, remainingToDispatch);
    if (canShift <= 0) return item;
    remainingToDispatch -= canShift;
    if (!primaryInvId) primaryInvId = item.id;
    return {
      ...item,
      reserved: Math.max(0, item.reserved - canShift),
      dispatched: item.dispatched + canShift,
      lastUpdated: now
    };
  });

  // Fallback safeguard if reserved wasn't sufficient due to custom test setup
  if (remainingToDispatch > 0) {
    return {
      ok: false,
      error: 'Reserved stock mismatch during dispatch confirmation.'
    };
  }

  const historyEntry = {
    id: generateNextId('INH', state.inventoryHistory, 1001),
    centreId,
    inventoryId: primaryInvId || 'INV-1001',
    action: 'Delivery Confirmed',
    referenceId,
    quantityChange: -qty,
    note: `Dispatched ${qty} blankets confirmed by ${shelterName} (${referenceId})`,
    timestamp: now
  };

  return {
    ok: true,
    state: {
      ...state,
      inventory: updatedInventory,
      inventoryHistory: [historyEntry, ...state.inventoryHistory]
    }
  };
}

export function releaseReservedStock(state, { centreId, quantity, referenceId, note }) {
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) return { ok: true, state };

  const now = nowIsoTimestamp();
  let remainingToRelease = qty;
  let primaryInvId = null;

  const updatedInventory = state.inventory.map((item) => {
    if (item.centreId !== centreId || remainingToRelease <= 0) return item;
    const canRelease = Math.min(item.reserved, remainingToRelease);
    if (canRelease <= 0) return item;
    remainingToRelease -= canRelease;
    if (!primaryInvId) primaryInvId = item.id;
    return {
      ...item,
      reserved: Math.max(0, item.reserved - canRelease),
      lastUpdated: now
    };
  });

  const historyEntry = {
    id: generateNextId('INH', state.inventoryHistory, 1001),
    centreId,
    inventoryId: primaryInvId || 'INV-1001',
    action: 'Reservation Released',
    referenceId,
    quantityChange: qty,
    note: note || `Released ${qty} reserved blankets (${referenceId})`,
    timestamp: now
  };

  return {
    ok: true,
    state: {
      ...state,
      inventory: updatedInventory,
      inventoryHistory: [historyEntry, ...state.inventoryHistory]
    }
  };
}
