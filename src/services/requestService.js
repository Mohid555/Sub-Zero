import { generateNextId } from '../utils/idGenerator.js';
import { nowIsoTimestamp, todayIsoDate } from '../utils/dateHelpers.js';
import { createNotification } from './notificationService.js';
import { reserveStockForAllocation } from './inventoryService.js';

export function submitShelterRequest(state, payload) {
  const {
    shelter,
    centreId,
    quantity,
    priority,
    stateName,
    district,
    deliveryAddress,
    description
  } = payload;

  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, error: 'Required quantity must be greater than 0.' };
  }
  if (!stateName || !district || !String(deliveryAddress || '').trim()) {
    return { ok: false, error: 'State, district, and complete delivery address are required.' };
  }

  // Pick chosen centre or nearest centre in district/first centre
  let centre = state.centres.find((c) => c.id === centreId);
  if (!centre) {
    centre =
      state.centres.find((c) => c.district.toLowerCase() === district.toLowerCase()) ||
      state.centres[0];
  }
  if (!centre) {
    return { ok: false, error: 'No collection centre available to route request.' };
  }

  const now = nowIsoTimestamp();
  const requestId = generateNextId('REQ', state.requests, 1001);

  const newRequest = {
    id: requestId,
    shelterId: shelter.id,
    shelterName: shelter.name,
    centreId: centre.id,
    centreName: centre.name,
    requestedQuantity: qty,
    approvedQuantity: 0,
    allocatedQuantity: 0,
    fulfilledQuantity: 0,
    priority: priority || 'Normal',
    status: 'Pending',
    description: String(description || '').trim(),
    addressSnapshot: {
      shelterName: shelter.name,
      state: stateName,
      district,
      address: String(deliveryAddress).trim()
    },
    requestDate: todayIsoDate(),
    createdAt: now,
    updatedAt: now
  };

  let nextNotifications = createNotification(state.notifications, {
    userId: shelter.id,
    message: `Shelter request ${requestId} (${qty} blankets) submitted to ${centre.name}.`,
    type: 'Shelter Request Submitted',
    relatedRecordId: requestId
  });

  nextNotifications = createNotification(nextNotifications, {
    userId: centre.id,
    message: `New ${priority || 'Normal'} shelter request ${requestId} (${qty} blankets) from ${shelter.name}.`,
    type: 'Shelter Request Submitted',
    relatedRecordId: requestId
  });

  return {
    ok: true,
    request: newRequest,
    state: {
      ...state,
      requests: [newRequest, ...state.requests],
      notifications: nextNotifications
    }
  };
}

export function reviewShelterRequest(state, { requestId, centreId, decision, approvedQuantity }) {
  const req = state.requests.find((r) => r.id === requestId);
  if (!req) return { ok: false, error: 'Shelter request not found.' };
  if (req.centreId !== centreId) {
    return { ok: false, error: 'Request does not belong to this collection centre.' };
  }

  const now = nowIsoTimestamp();
  if (decision === 'Reject') {
    const updatedRequests = state.requests.map((r) =>
      r.id === requestId
        ? { ...r, status: 'Rejected', approvedQuantity: 0, updatedAt: now }
        : r
    );
    const nextNotifications = createNotification(state.notifications, {
      userId: req.shelterId,
      message: `Request ${requestId} was rejected by ${req.centreName}.`,
      type: 'Request Rejected',
      relatedRecordId: requestId
    });
    return {
      ok: true,
      state: { ...state, requests: updatedRequests, notifications: nextNotifications }
    };
  }

  const qty = Number(approvedQuantity);
  if (!Number.isFinite(qty) || qty <= 0 || qty > req.requestedQuantity) {
    return {
      ok: false,
      error: `Approved quantity must be between 1 and ${req.requestedQuantity}.`
    };
  }

  const newStatus = qty < req.requestedQuantity ? 'Partially Approved' : 'Approved';
  const updatedRequests = state.requests.map((r) =>
    r.id === requestId
      ? { ...r, approvedQuantity: qty, status: newStatus, updatedAt: now }
      : r
  );

  const nextNotifications = createNotification(state.notifications, {
    userId: req.shelterId,
    message: `Request ${requestId} ${newStatus.toLowerCase()} for ${qty} blankets by ${req.centreName}.`,
    type: 'Request Approved',
    relatedRecordId: requestId
  });

  return {
    ok: true,
    state: {
      ...state,
      requests: updatedRequests,
      notifications: nextNotifications
    }
  };
}

export function allocateBlanketsToRequest(state, { requestId, centreId, quantity }) {
  const req = state.requests.find((r) => r.id === requestId);
  if (!req) return { ok: false, error: 'Shelter request not found.' };
  if (req.centreId !== centreId) {
    return { ok: false, error: 'Request belongs to another collection centre.' };
  }
  if (!['Approved', 'Partially Approved', 'Allocated', 'In Progress'].includes(req.status)) {
    return { ok: false, error: 'Request must be approved before allocating blankets.' };
  }

  const qty = Number(quantity);
  const remainingApproved = (req.approvedQuantity || 0) - (req.allocatedQuantity || 0);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, error: 'Allocation quantity must be greater than 0.' };
  }
  if (qty > remainingApproved) {
    return {
      ok: false,
      error: `Only ${remainingApproved} approved blankets remain unallocated for this request.`
    };
  }

  const centre = state.centres.find((c) => c.id === centreId);
  const reserveRes = reserveStockForAllocation(state, {
    centreId,
    quantity: qty,
    referenceId: req.id,
    shelterName: req.addressSnapshot?.shelterName || req.shelterName
  });
  if (!reserveRes.ok) return reserveRes;

  const now = nowIsoTimestamp();
  const deliveryId = generateNextId('DEL', reserveRes.state.deliveries, 1001);

  const newDelivery = {
    id: deliveryId,
    type: 'CENTRE_TO_SHELTER',
    donationId: null,
    requestId: req.id,
    sourceLabel: centre ? centre.name : req.centreName,
    donorDistrict: null,
    donorState: null,
    pickupAddress: centre ? centre.address : '',
    centreId,
    centreName: centre ? centre.name : req.centreName,
    centreDistrict: centre ? centre.district : '',
    shelterId: req.shelterId,
    shelterName: req.addressSnapshot?.shelterName || req.shelterName,
    shelterDistrict: req.addressSnapshot?.district || '',
    destinationAddress: req.addressSnapshot?.address || '',
    quantity: qty,
    preferredDate: todayIsoDate(),
    volunteerId: null,
    volunteerName: null,
    status: 'Available for Pickup',
    createdAt: now,
    updatedAt: now
  };

  const newAllocatedTotal = (req.allocatedQuantity || 0) + qty;
  const nextReqStatus =
    req.status === 'Partially Approved' && newAllocatedTotal < req.requestedQuantity
      ? 'Partially Approved'
      : 'Allocated';

  const updatedRequests = reserveRes.state.requests.map((r) =>
    r.id === requestId
      ? {
          ...r,
          allocatedQuantity: newAllocatedTotal,
          status: nextReqStatus,
          updatedAt: now
        }
      : r
  );

  const nextNotifications = createNotification(reserveRes.state.notifications, {
    userId: req.shelterId,
    message: `${qty} blankets allocated for ${req.id} (Delivery ${deliveryId}) and ready for volunteer dispatch.`,
    type: 'Blankets Allocated',
    relatedRecordId: deliveryId
  });

  return {
    ok: true,
    delivery: newDelivery,
    state: {
      ...reserveRes.state,
      requests: updatedRequests,
      deliveries: [newDelivery, ...reserveRes.state.deliveries],
      notifications: nextNotifications
    }
  };
}
