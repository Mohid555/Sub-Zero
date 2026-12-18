import test from 'node:test';
import assert from 'node:assert/strict';
import { getSeedData } from './storageService.js';
import { loginWithRoleAndDistrict, updateUserProfile } from './authService.js';
import { submitDonation, confirmDonationReceipt, sanitizeDonationForCentre } from './donationService.js';
import { getCentreInventorySummary } from './inventoryService.js';
import { submitShelterRequest, reviewShelterRequest, allocateBlanketsToRequest } from './requestService.js';
import { claimDeliveryTask, advanceVolunteerDeliveryStatus, confirmShelterDeliveryReceipt, cancelDeliveryTask } from './deliveryService.js';

test('loginWithRoleAndDistrict handles volunteer without district and auto-provisions new district accounts', () => {
  const seed = getSeedData();

  const volRes = loginWithRoleAndDistrict(seed, { role: 'volunteer', district: '' });
  assert.equal(volRes.ok, true);
  assert.equal(volRes.user.role, 'volunteer');

  const existingDonor = loginWithRoleAndDistrict(seed, { role: 'donor', district: 'Erode' });
  assert.equal(existingDonor.ok, true);
  assert.equal(existingDonor.user.id, 'DNR-1001');

  const newDistrictCentre = loginWithRoleAndDistrict(seed, { role: 'centre', district: 'Vellore' });
  assert.equal(newDistrictCentre.ok, true);
  assert.equal(newDistrictCentre.user.district, 'Vellore');
  assert.equal(newDistrictCentre.state.centres.some((c) => c.district === 'Vellore'), true);
});

test('full 14-step end-to-end journey: donor -> volunteer -> centre -> shelter -> volunteer -> shelter', () => {
  let state = getSeedData();

  // 1. Donor in Erode logs in and donates 20 blankets via Volunteer Pickup
  const donorLogin = loginWithRoleAndDistrict(state, { role: 'donor', district: 'Erode' });
  assert.equal(donorLogin.ok, true);
  const donor = donorLogin.user;

  const initialInv = getCentreInventorySummary(state.inventory, 'CEN-1001');
  const donRes = submitDonation(state, {
    donor,
    quantity: 20,
    stateName: 'Tamil Nadu',
    district: 'Erode',
    centreId: 'CEN-1001',
    deliveryMethod: 'Volunteer Pickup',
    pickupAddress: '45 Thindal Road, Erode',
    preferredDate: '2026-12-18',
    instructions: 'Call at gate'
  });
  assert.equal(donRes.ok, true);
  state = donRes.state;
  const newDonation = donRes.donation;

  // 2. Collection centre sees donation as district label only (no personal name)
  const sanitized = sanitizeDonationForCentre(newDonation);
  assert.equal(sanitized.donorDistrictLabel, 'Erode District');
  assert.equal('donorName' in sanitized, false);

  // Inventory must NOT increase before confirmation
  const invBeforeConfirm = getCentreInventorySummary(state.inventory, 'CEN-1001');
  assert.equal(invBeforeConfirm.totalReceived, initialInv.totalReceived);

  // 3. Volunteer claims Donor -> Centre task
  const vol1 = state.users.find((u) => u.id === 'VOL-1001');
  const vol2 = state.users.find((u) => u.id === 'VOL-1002');
  const pickupTask = state.deliveries.find((d) => d.donationId === newDonation.id);
  assert.ok(pickupTask);

  const claimRes = claimDeliveryTask(state, { deliveryId: pickupTask.id, volunteer: vol1 });
  assert.equal(claimRes.ok, true);
  state = claimRes.state;

  // Second volunteer cannot claim same task
  const doubleClaim = claimDeliveryTask(state, { deliveryId: pickupTask.id, volunteer: vol2 });
  assert.equal(doubleClaim.ok, false);

  // 4. Volunteer completes pickup -> in transit -> delivery successful (Awaiting Receiver Confirmation)
  let stepRes = advanceVolunteerDeliveryStatus(state, {
    deliveryId: pickupTask.id,
    volunteerId: vol1.id,
    nextStatus: 'Picked Up'
  });
  assert.equal(stepRes.ok, true);
  state = stepRes.state;

  stepRes = advanceVolunteerDeliveryStatus(state, {
    deliveryId: pickupTask.id,
    volunteerId: vol1.id,
    nextStatus: 'In Transit'
  });
  assert.equal(stepRes.ok, true);
  state = stepRes.state;

  stepRes = advanceVolunteerDeliveryStatus(state, {
    deliveryId: pickupTask.id,
    volunteerId: vol1.id,
    nextStatus: 'Awaiting Receiver Confirmation'
  });
  assert.equal(stepRes.ok, true);
  state = stepRes.state;

  // 5 & 6. Centre confirms receipt -> inventory increases by 20
  const confirmDonRes = confirmDonationReceipt(state, {
    donationId: newDonation.id,
    centreId: 'CEN-1001'
  });
  assert.equal(confirmDonRes.ok, true);
  state = confirmDonRes.state;

  const invAfterConfirm = getCentreInventorySummary(state.inventory, 'CEN-1001');
  assert.equal(invAfterConfirm.totalReceived, initialInv.totalReceived + 20);
  assert.equal(invAfterConfirm.available, initialInv.available + 20);

  // 7. Shelter requests 15 blankets
  const shelter = state.users.find((u) => u.id === 'SHL-1001');
  const reqRes = submitShelterRequest(state, {
    shelter,
    centreId: 'CEN-1001',
    quantity: 15,
    priority: 'Urgent',
    stateName: 'Tamil Nadu',
    district: 'Erode',
    deliveryAddress: '15 Brough Road, Near VOC Park, Erode 638001',
    description: 'Winter night shelter batch'
  });
  assert.equal(reqRes.ok, true);
  state = reqRes.state;
  const newReq = reqRes.request;

  // 8. Centre approves and allocates 15 blankets
  const revRes = reviewShelterRequest(state, {
    requestId: newReq.id,
    centreId: 'CEN-1001',
    decision: 'Approve',
    approvedQuantity: 15
  });
  assert.equal(revRes.ok, true);
  state = revRes.state;

  // Over-allocation check must fail
  const overAlloc = allocateBlanketsToRequest(state, {
    requestId: newReq.id,
    centreId: 'CEN-1001',
    quantity: 9999
  });
  assert.equal(overAlloc.ok, false);

  const allocRes = allocateBlanketsToRequest(state, {
    requestId: newReq.id,
    centreId: 'CEN-1001',
    quantity: 15
  });
  assert.equal(allocRes.ok, true);
  state = allocRes.state;
  const shelterDelivery = allocRes.delivery;

  const invAfterAlloc = getCentreInventorySummary(state.inventory, 'CEN-1001');
  assert.equal(invAfterAlloc.reserved, invAfterConfirm.reserved + 15);
  assert.equal(invAfterAlloc.available, invAfterConfirm.available - 15);

  // 9 & 10. Volunteer claims Centre -> Shelter task & delivers
  const claimOut = claimDeliveryTask(state, { deliveryId: shelterDelivery.id, volunteer: vol2 });
  assert.equal(claimOut.ok, true);
  state = claimOut.state;

  for (const nextStatus of ['Picked Up', 'In Transit', 'Awaiting Receiver Confirmation']) {
    const res = advanceVolunteerDeliveryStatus(state, {
      deliveryId: shelterDelivery.id,
      volunteerId: vol2.id,
      nextStatus
    });
    assert.equal(res.ok, true);
    state = res.state;
  }

  // Must NOT auto-confirm before shelter confirms
  assert.equal(
    state.deliveries.find((d) => d.id === shelterDelivery.id).status,
    'Awaiting Receiver Confirmation'
  );

  // 11, 12, 13. Shelter confirms receipt -> delivery & request update, reserved -> dispatched
  const confirmShelter = confirmShelterDeliveryReceipt(state, {
    deliveryId: shelterDelivery.id,
    shelterId: shelter.id
  });
  assert.equal(confirmShelter.ok, true);
  state = confirmShelter.state;

  const finalInv = getCentreInventorySummary(state.inventory, 'CEN-1001');
  assert.equal(finalInv.reserved, invAfterConfirm.reserved);
  assert.equal(finalInv.dispatched, invAfterConfirm.dispatched + 15);
  assert.equal(finalInv.available, invAfterConfirm.available - 15);

  const finalReq = state.requests.find((r) => r.id === newReq.id);
  assert.equal(finalReq.fulfilledQuantity, 15);
  assert.equal(finalReq.status, 'Confirmed');
});

test('shelter profile location update does not mutate existing request or delivery destination snapshots', () => {
  let state = getSeedData();
  const shelter = state.users.find((u) => u.id === 'SHL-1001');
  const existingReq = state.requests.find((r) => r.id === 'REQ-1002');
  const existingDel = state.deliveries.find((d) => d.id === 'DEL-1010');

  const updatedShelter = {
    ...shelter,
    district: 'Tiruppur',
    address: '99 Avinashi Main Road, Tiruppur 641602'
  };
  state = updateUserProfile(state, updatedShelter);

  const reqAfter = state.requests.find((r) => r.id === 'REQ-1002');
  const delAfter = state.deliveries.find((d) => d.id === 'DEL-1010');
  assert.equal(reqAfter.addressSnapshot.address, existingReq.addressSnapshot.address);
  assert.equal(delAfter.destinationAddress, existingDel.destinationAddress);
});

test('cancelling an allocated shelter delivery releases reserved stock back to available', () => {
  let state = getSeedData();
  const before = getCentreInventorySummary(state.inventory, 'CEN-1002');
  const cancelRes = cancelDeliveryTask(state, { deliveryId: 'DEL-1011' });
  assert.equal(cancelRes.ok, true);
  const after = getCentreInventorySummary(cancelRes.state.inventory, 'CEN-1002');
  assert.equal(after.reserved, before.reserved - 40);
  assert.equal(after.available, before.available + 40);
});
