export const DELIVERY_STATUS_FLOW = [
  'Pending',
  'Available for Pickup',
  'Claimed',
  'Picked Up',
  'In Transit',
  'Awaiting Receiver Confirmation',
  'Confirmed',
  'Cancelled'
];

export const VOLUNTEER_NEXT_STATUS = {
  'Available for Pickup': 'Claimed',
  Claimed: 'Picked Up',
  'Picked Up': 'In Transit',
  'In Transit': 'Awaiting Receiver Confirmation'
};

export const VOLUNTEER_ACTION_LABELS = {
  'Available for Pickup': 'Claim Task',
  Claimed: 'Mark Picked Up',
  'Picked Up': 'Mark In Transit',
  'In Transit': 'Mark Delivery Successful'
};

export function canVolunteerAdvance(currentStatus, targetStatus) {
  return VOLUNTEER_NEXT_STATUS[currentStatus] === targetStatus;
}

export function getDonorTrackingSteps(donation) {
  if (!donation) return [];
  const isSelfDrop = donation.deliveryMethod === 'Self Drop-off';
  const status = donation.status;

  if (isSelfDrop) {
    const isConfirmed = status === 'Confirmed';
    const isDelivered =
      status === 'Awaiting Receiver Confirmation' || status === 'Confirmed';
    return [
      { key: 'submitted', label: 'Donation Submitted', completed: true },
      {
        key: 'delivered',
        label: 'Delivered to Collection Centre',
        completed: isDelivered || isConfirmed
      },
      {
        key: 'confirmed',
        label: 'Centre Confirmed Receipt',
        completed: isConfirmed
      }
    ];
  }

  const order = [
    'Available for Pickup',
    'Claimed',
    'Picked Up',
    'In Transit',
    'Awaiting Receiver Confirmation',
    'Confirmed'
  ];
  const idx = order.indexOf(status);

  return [
    { key: 'submitted', label: 'Donation Submitted', completed: true },
    {
      key: 'claimed',
      label: 'Volunteer Assigned',
      completed: idx >= 1 || Boolean(donation.volunteerId)
    },
    { key: 'picked', label: 'Picked Up', completed: idx >= 2 },
    { key: 'transit', label: 'In Transit', completed: idx >= 3 },
    {
      key: 'delivered',
      label: 'Delivered to Collection Centre',
      completed: idx >= 4
    },
    {
      key: 'confirmed',
      label: 'Centre Confirmed Receipt',
      completed: idx >= 5
    }
  ];
}

export function getShelterDeliverySteps(delivery) {
  if (!delivery) return [];
  const order = [
    'Available for Pickup',
    'Claimed',
    'Picked Up',
    'In Transit',
    'Awaiting Receiver Confirmation',
    'Confirmed'
  ];
  const idx = order.indexOf(delivery.status);

  return [
    { key: 'allocated', label: 'Blankets Allocated', completed: true },
    {
      key: 'claimed',
      label: 'Volunteer Claimed',
      completed: idx >= 1 || Boolean(delivery.volunteerId)
    },
    { key: 'picked', label: 'Picked Up from Centre', completed: idx >= 2 },
    { key: 'transit', label: 'In Transit to Shelter', completed: idx >= 3 },
    {
      key: 'arrived',
      label: 'Awaiting Shelter Confirmation',
      completed: idx >= 4
    },
    { key: 'confirmed', label: 'Shelter Confirmed Receipt', completed: idx >= 5 }
  ];
}

export function getStatusBadgeStyle(status) {
  switch (status) {
    case 'Confirmed':
    case 'Fulfilled':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Approved':
    case 'Allocated':
      return 'bg-[#DCEBFA] text-[#142B4A] border-[#B6D4F4]';
    case 'Partially Approved':
    case 'Awaiting Receiver Confirmation':
    case 'Delivered':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'In Transit':
    case 'Picked Up':
    case 'Claimed':
    case 'In Progress':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Available for Pickup':
    case 'Pending':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'Rejected':
    case 'Cancelled':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getPriorityBadgeStyle(priority) {
  switch (priority) {
    case 'Urgent':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'High':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}
