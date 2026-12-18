import { generateNextId } from '../utils/idGenerator.js';
import { nowIsoTimestamp } from '../utils/dateHelpers.js';
import { createNotification } from './notificationService.js';
import { increaseStockOnDonationConfirm } from './inventoryService.js';

export function sanitizeDonationForCentre(donation) {
  if (!donation) return null;
  const { donorName, donorId, pickupAddress, ...rest } = donation;
  return {
    ...rest,
    donorDistrictLabel: `${donation.donorDistrict} District`
  };
}

export function submitDonation(state, payload) {
  const {
    donor,
    quantity,
    stateName,
    district,
    centreId,
    deliveryMethod,
    pickupAddress,
    preferredDate,
    instructions
  } = payload;

  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, error: 'Please enter a valid blanket quantity greater than 0.' };
  }
  if (!stateName || !district) {
    return { ok: false, error: 'Please select both state and district.' };
  }
  if (!centreId) {
    return { ok: false, error: 'Please select a collection centre.' };
  }
  if (deliveryMethod === 'Volunteer Pickup' && !String(pickupAddress || '').trim()) {
    return { ok: false, error: 'Pickup address is required for Volunteer Pickup.' };
  }

  const centre = state.centres.find((c) => c.id === centreId);
  if (!centre) {
    return { ok: false, error: 'Selected collection centre was not found.' };
  }

  const now = nowIsoTimestamp();
  const isPickup = deliveryMethod === 'Volunteer Pickup';
  const donationId = generateNextId('DON', state.donations, 1001);
  const initialStatus = isPickup ? 'Available for Pickup' : 'Pending';

  const newDonation = {
    id: donationId,
    donorId: donor.id,
    donorName: donor.name,
    donorDistrict: district,
    donorState: stateName,
    centreId: centre.id,
    centreName: centre.name,
    quantity: qty,
    deliveryMethod,
    pickupAddress: isPickup ? String(pickupAddress).trim() : '',
    preferredDate: preferredDate || now.slice(0, 10),
    instructions: String(instructions || '').trim(),
    status: initialStatus,
    volunteerId: null,
    volunteerName: null,
    createdAt: now,
    updatedAt: now
  };

  let nextDeliveries = [...state.deliveries];
  if (isPickup) {
    const deliveryId = generateNextId('DEL', nextDeliveries, 1001);
    const newDelivery = {
      id: deliveryId,
      type: 'DONOR_TO_CENTRE',
      donationId,
      requestId: null,
      sourceLabel: `${district} District`,
      donorDistrict: district,
      donorState: stateName,
      pickupAddress: String(pickupAddress).trim(),
      centreId: centre.id,
      centreName: centre.name,
      centreDistrict: centre.district,
      shelterId: null,
      shelterName: null,
      shelterDistrict: null,
      destinationAddress: centre.address,
      quantity: qty,
      preferredDate: preferredDate || now.slice(0, 10),
      volunteerId: null,
      volunteerName: null,
      status: 'Available for Pickup',
      createdAt: now,
      updatedAt: now
    };
    nextDeliveries = [newDelivery, ...nextDeliveries];
  }

  let nextNotifications = createNotification(state.notifications, {
    userId: donor.id,
    message: `Donation ${donationId} (${qty} blankets) submitted to ${centre.name}.`,
    type: 'Donation Submitted',
    relatedRecordId: donationId
  });

  nextNotifications = createNotification(nextNotifications, {
    userId: centre.id,
    message: `New incoming donation ${donationId} (${qty} blankets) from ${district} District.`,
    type: 'Donation Submitted',
    relatedRecordId: donationId
  });

  return {
    ok: true,
    donation: newDonation,
    state: {
      ...state,
      donations: [newDonation, ...state.donations],
      deliveries: nextDeliveries,
      notifications: nextNotifications
    }
  };
}

export function confirmDonationReceipt(state, { donationId, centreId }) {
  const donation = state.donations.find((d) => d.id === donationId);
  if (!donation) {
    return { ok: false, error: 'Donation record not found.' };
  }
  if (donation.centreId !== centreId) {
    return { ok: false, error: 'This donation belongs to a different collection centre.' };
  }
  if (donation.status === 'Confirmed') {
    return { ok: false, error: 'Donation receipt has already been confirmed.' };
  }
  if (donation.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled donations cannot be confirmed.' };
  }
  if (
    donation.deliveryMethod === 'Volunteer Pickup' &&
    donation.status !== 'Awaiting Receiver Confirmation'
  ) {
    return {
      ok: false,
      error: 'Volunteer pickup must be marked delivered before the centre can confirm receipt.'
    };
  }

  const now = nowIsoTimestamp();
  const invRes = increaseStockOnDonationConfirm(state, {
    centreId: donation.centreId,
    centreName: donation.centreName,
    quantity: donation.quantity,
    referenceId: donation.id,
    donorDistrict: donation.donorDistrict
  });

  if (!invRes.ok) return invRes;

  const updatedDonations = invRes.state.donations.map((d) =>
    d.id === donationId ? { ...d, status: 'Confirmed', updatedAt: now } : d
  );

  const updatedDeliveries = invRes.state.deliveries.map((del) =>
    del.donationId === donationId
      ? { ...del, status: 'Confirmed', updatedAt: now }
      : del
  );

  let nextNotifications = createNotification(invRes.state.notifications, {
    userId: donation.donorId,
    message: `Your donation ${donation.id} (${donation.quantity} blankets) was confirmed by ${donation.centreName}.`,
    type: 'Donation Confirmed',
    relatedRecordId: donation.id
  });

  if (donation.volunteerId) {
    nextNotifications = createNotification(nextNotifications, {
      userId: donation.volunteerId,
      message: `${donation.centreName} confirmed receipt for ${donation.id}.`,
      type: 'Delivery Confirmed',
      relatedRecordId: donation.id
    });
  }

  return {
    ok: true,
    state: {
      ...invRes.state,
      donations: updatedDonations,
      deliveries: updatedDeliveries,
      notifications: nextNotifications
    }
  };
}
