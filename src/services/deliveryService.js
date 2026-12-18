import { canVolunteerAdvance } from '../utils/statusHelpers.js';
import { nowIsoTimestamp } from '../utils/dateHelpers.js';
import { createNotification } from './notificationService.js';
import { dispatchReservedStock, releaseReservedStock } from './inventoryService.js';

export function claimDeliveryTask(state, { deliveryId, volunteer }) {
  const delivery = state.deliveries.find((d) => d.id === deliveryId);
  if (!delivery) return { ok: false, error: 'Delivery task not found.' };
  if (delivery.status !== 'Available for Pickup' || delivery.volunteerId) {
    return {
      ok: false,
      error: 'This delivery task has already been claimed by another volunteer.'
    };
  }

  const now = nowIsoTimestamp();
  const updatedDeliveries = state.deliveries.map((d) =>
    d.id === deliveryId
      ? {
          ...d,
          volunteerId: volunteer.id,
          volunteerName: volunteer.name,
          status: 'Claimed',
          updatedAt: now
        }
      : d
  );

  let updatedDonations = state.donations;
  let updatedRequests = state.requests;
  let nextNotifications = state.notifications;

  if (delivery.type === 'DONOR_TO_CENTRE' && delivery.donationId) {
    const donation = state.donations.find((d) => d.id === delivery.donationId);
    updatedDonations = state.donations.map((d) =>
      d.id === delivery.donationId
        ? {
            ...d,
            volunteerId: volunteer.id,
            volunteerName: volunteer.name,
            status: 'Claimed',
            updatedAt: now
          }
        : d
    );
    if (donation) {
      nextNotifications = createNotification(nextNotifications, {
        userId: donation.donorId,
        message: `Volunteer ${volunteer.name} claimed pickup for ${donation.id} (${donation.quantity} blankets).`,
        type: 'Volunteer Assigned',
        relatedRecordId: donation.id
      });
    }
    nextNotifications = createNotification(nextNotifications, {
      userId: delivery.centreId,
      message: `Volunteer ${volunteer.name} assigned to incoming donation ${delivery.donationId}.`,
      type: 'Volunteer Assigned',
      relatedRecordId: delivery.donationId
    });
  }

  if (delivery.type === 'CENTRE_TO_SHELTER' && delivery.requestId) {
    updatedRequests = state.requests.map((r) =>
      r.id === delivery.requestId && r.status === 'Allocated'
        ? { ...r, status: 'In Progress', updatedAt: now }
        : r
    );
    nextNotifications = createNotification(nextNotifications, {
      userId: delivery.shelterId,
      message: `Volunteer ${volunteer.name} claimed delivery ${delivery.id} (${delivery.quantity} blankets) to your shelter.`,
      type: 'Volunteer Assigned',
      relatedRecordId: delivery.id
    });
    nextNotifications = createNotification(nextNotifications, {
      userId: delivery.centreId,
      message: `Volunteer ${volunteer.name} claimed outgoing delivery ${delivery.id} for ${delivery.shelterName}.`,
      type: 'Volunteer Assigned',
      relatedRecordId: delivery.id
    });
  }

  return {
    ok: true,
    state: {
      ...state,
      deliveries: updatedDeliveries,
      donations: updatedDonations,
      requests: updatedRequests,
      notifications: nextNotifications
    }
  };
}

export function advanceVolunteerDeliveryStatus(state, { deliveryId, volunteerId, nextStatus }) {
  const delivery = state.deliveries.find((d) => d.id === deliveryId);
  if (!delivery) return { ok: false, error: 'Delivery task not found.' };
  if (delivery.volunteerId !== volunteerId) {
    return { ok: false, error: 'Only the assigned volunteer can update this delivery.' };
  }
  if (!canVolunteerAdvance(delivery.status, nextStatus)) {
    return {
      ok: false,
      error: `Invalid status transition from "${delivery.status}" to "${nextStatus}".`
    };
  }

  const now = nowIsoTimestamp();
  const updatedDeliveries = state.deliveries.map((d) =>
    d.id === deliveryId ? { ...d, status: nextStatus, updatedAt: now } : d
  );

  let updatedDonations = state.donations;
  let updatedRequests = state.requests;
  let nextNotifications = state.notifications;

  if (delivery.type === 'DONOR_TO_CENTRE' && delivery.donationId) {
    const donation = state.donations.find((d) => d.id === delivery.donationId);
    updatedDonations = state.donations.map((d) =>
      d.id === delivery.donationId ? { ...d, status: nextStatus, updatedAt: now } : d
    );

    if (donation) {
      if (nextStatus === 'Picked Up') {
        nextNotifications = createNotification(nextNotifications, {
          userId: donation.donorId,
          message: `Donation ${donation.id} has been picked up by ${delivery.volunteerName}.`,
          type: 'Pickup Completed',
          relatedRecordId: donation.id
        });
      } else if (nextStatus === 'In Transit') {
        nextNotifications = createNotification(nextNotifications, {
          userId: donation.donorId,
          message: `Donation ${donation.id} is now In Transit to ${delivery.centreName}.`,
          type: 'Delivery In Transit',
          relatedRecordId: donation.id
        });
      } else if (nextStatus === 'Awaiting Receiver Confirmation') {
        nextNotifications = createNotification(nextNotifications, {
          userId: donation.donorId,
          message: `Donation ${donation.id} reached ${delivery.centreName} and awaits receipt confirmation.`,
          type: 'Delivery Awaiting Confirmation',
          relatedRecordId: donation.id
        });
        nextNotifications = createNotification(nextNotifications, {
          userId: delivery.centreId,
          message: `Volunteer ${delivery.volunteerName} marked ${donation.id} (${donation.quantity} blankets) delivered. Please confirm receipt.`,
          type: 'Delivery Awaiting Confirmation',
          relatedRecordId: donation.id
        });
      }
    }
  }

  if (delivery.type === 'CENTRE_TO_SHELTER') {
    if (nextStatus === 'In Transit' && delivery.shelterId) {
      nextNotifications = createNotification(nextNotifications, {
        userId: delivery.shelterId,
        message: `Delivery ${delivery.id} (${delivery.quantity} blankets) is In Transit to your shelter.`,
        type: 'Delivery In Transit',
        relatedRecordId: delivery.id
      });
    } else if (nextStatus === 'Awaiting Receiver Confirmation') {
      if (delivery.requestId) {
        updatedRequests = state.requests.map((r) =>
          r.id === delivery.requestId ? { ...r, status: 'Delivered', updatedAt: now } : r
        );
      }
      nextNotifications = createNotification(nextNotifications, {
        userId: delivery.shelterId,
        message: `Delivery ${delivery.id} (${delivery.quantity} blankets) arrived! Please confirm receipt.`,
        type: 'Delivery Awaiting Confirmation',
        relatedRecordId: delivery.id
      });
      nextNotifications = createNotification(nextNotifications, {
        userId: delivery.centreId,
        message: `Volunteer ${delivery.volunteerName} delivered ${delivery.id} to ${delivery.shelterName}. Awaiting shelter confirmation.`,
        type: 'Delivery Awaiting Confirmation',
        relatedRecordId: delivery.id
      });
    }
  }

  return {
    ok: true,
    state: {
      ...state,
      deliveries: updatedDeliveries,
      donations: updatedDonations,
      requests: updatedRequests,
      notifications: nextNotifications
    }
  };
}

export function confirmShelterDeliveryReceipt(state, { deliveryId, shelterId }) {
  const delivery = state.deliveries.find((d) => d.id === deliveryId);
  if (!delivery) return { ok: false, error: 'Delivery record not found.' };
  if (delivery.type !== 'CENTRE_TO_SHELTER' || delivery.shelterId !== shelterId) {
    return { ok: false, error: 'Unauthorized delivery confirmation.' };
  }
  if (delivery.status !== 'Awaiting Receiver Confirmation') {
    return { ok: false, error: 'Delivery is not awaiting receiver confirmation.' };
  }

  const dispatchRes = dispatchReservedStock(state, {
    centreId: delivery.centreId,
    quantity: delivery.quantity,
    referenceId: delivery.id,
    shelterName: delivery.shelterName
  });
  if (!dispatchRes.ok) return dispatchRes;

  const now = nowIsoTimestamp();
  const updatedDeliveries = dispatchRes.state.deliveries.map((d) =>
    d.id === deliveryId ? { ...d, status: 'Confirmed', updatedAt: now } : d
  );

  const updatedRequests = dispatchRes.state.requests.map((r) => {
    if (r.id !== delivery.requestId) return r;
    const nextFulfilled = (r.fulfilledQuantity || 0) + delivery.quantity;
    const isComplete =
      nextFulfilled >= r.requestedQuantity ||
      (r.approvedQuantity > 0 &&
        nextFulfilled >= r.approvedQuantity &&
        r.status !== 'Partially Approved');
    const nextStatus = isComplete
      ? 'Confirmed'
      : nextFulfilled < r.requestedQuantity && r.approvedQuantity < r.requestedQuantity
      ? 'Partially Approved'
      : 'In Progress';
    return {
      ...r,
      fulfilledQuantity: nextFulfilled,
      status: nextStatus,
      updatedAt: now
    };
  });

  let nextNotifications = createNotification(dispatchRes.state.notifications, {
    userId: delivery.centreId,
    message: `${delivery.shelterName} confirmed receipt of delivery ${delivery.id} (${delivery.quantity} blankets).`,
    type: 'Delivery Confirmed',
    relatedRecordId: delivery.id
  });

  if (delivery.volunteerId) {
    nextNotifications = createNotification(nextNotifications, {
      userId: delivery.volunteerId,
      message: `${delivery.shelterName} confirmed receipt for ${delivery.id}. Thank you!`,
      type: 'Delivery Confirmed',
      relatedRecordId: delivery.id
    });
  }

  return {
    ok: true,
    state: {
      ...dispatchRes.state,
      deliveries: updatedDeliveries,
      requests: updatedRequests,
      notifications: nextNotifications
    }
  };
}

export function cancelDeliveryTask(state, { deliveryId }) {
  const delivery = state.deliveries.find((d) => d.id === deliveryId);
  if (!delivery) return { ok: false, error: 'Delivery not found.' };
  if (delivery.status === 'Confirmed' || delivery.status === 'Cancelled') {
    return { ok: false, error: 'Cannot cancel a completed or already cancelled delivery.' };
  }

  let nextState = state;
  if (delivery.type === 'CENTRE_TO_SHELTER') {
    const relRes = releaseReservedStock(state, {
      centreId: delivery.centreId,
      quantity: delivery.quantity,
      referenceId: delivery.id,
      note: `Cancelled delivery ${delivery.id} returned ${delivery.quantity} blankets to available stock`
    });
    if (!relRes.ok) return relRes;
    nextState = relRes.state;
  }

  const now = nowIsoTimestamp();
  const updatedDeliveries = nextState.deliveries.map((d) =>
    d.id === deliveryId ? { ...d, status: 'Cancelled', updatedAt: now } : d
  );

  const updatedDonations =
    delivery.type === 'DONOR_TO_CENTRE' && delivery.donationId
      ? nextState.donations.map((don) =>
          don.id === delivery.donationId
            ? { ...don, status: 'Cancelled', updatedAt: now }
            : don
        )
      : nextState.donations;

  return {
    ok: true,
    state: {
      ...nextState,
      deliveries: updatedDeliveries,
      donations: updatedDonations
    }
  };
}
