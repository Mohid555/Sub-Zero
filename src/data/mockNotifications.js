export const INITIAL_NOTIFICATIONS = [
  {
    id: 'NTF-1001',
    userId: 'DNR-1001',
    message: 'Your donation DON-1001 (35 blankets) was confirmed by Erode Winter Relief Centre.',
    type: 'Donation Confirmed',
    relatedRecordId: 'DON-1001',
    isRead: true,
    createdDate: '2026-12-01T16:40:00Z'
  },
  {
    id: 'NTF-1002',
    userId: 'DNR-1001',
    message: 'Your self drop-off DON-1002 (18 blankets) has been added to Erode Winter Relief Centre stock.',
    type: 'Donation Confirmed',
    relatedRecordId: 'DON-1002',
    isRead: true,
    createdDate: '2026-12-03T15:10:00Z'
  },
  {
    id: 'NTF-1003',
    userId: 'DNR-1001',
    message: 'Volunteer Priya Dharshini claimed pickup for DON-1003 (24 blankets).',
    type: 'Volunteer Assigned',
    relatedRecordId: 'DON-1003',
    isRead: false,
    createdDate: '2026-12-16T09:00:00Z'
  },
  {
    id: 'NTF-1004',
    userId: 'DNR-1001',
    message: 'Donation DON-1003 is now In Transit to Erode Winter Relief Centre.',
    type: 'Delivery In Transit',
    relatedRecordId: 'DON-1003',
    isRead: false,
    createdDate: '2026-12-16T11:20:00Z'
  },
  {
    id: 'NTF-1005',
    userId: 'DNR-1001',
    message: 'Donation DON-1004 (15 blankets) submitted and awaiting volunteer pickup.',
    type: 'Donation Submitted',
    relatedRecordId: 'DON-1004',
    isRead: false,
    createdDate: '2026-12-17T07:30:00Z'
  },
  {
    id: 'NTF-1006',
    userId: 'CEN-1001',
    message: 'New incoming donation DON-1004 (15 blankets) from Erode District.',
    type: 'Donation Submitted',
    relatedRecordId: 'DON-1004',
    isRead: false,
    createdDate: '2026-12-17T07:30:00Z'
  },
  {
    id: 'NTF-1007',
    userId: 'CEN-1001',
    message: 'Self drop-off DON-1023 (27 blankets) from Erode District is ready for receipt confirmation.',
    type: 'Donation Submitted',
    relatedRecordId: 'DON-1023',
    isRead: false,
    createdDate: '2026-12-17T09:50:00Z'
  },
  {
    id: 'NTF-1008',
    userId: 'CEN-1001',
    message: "New shelter request REQ-1003 (30 blankets) submitted by Hope Children's Shelter.",
    type: 'Shelter Request Submitted',
    relatedRecordId: 'REQ-1003',
    isRead: false,
    createdDate: '2026-12-17T08:00:00Z'
  },
  {
    id: 'NTF-1009',
    userId: 'CEN-1003',
    message: 'Volunteer Arjun Karthik marked DON-1008 (22 blankets) as delivered. Confirm receipt.',
    type: 'Delivery Awaiting Confirmation',
    relatedRecordId: 'DON-1008',
    isRead: false,
    createdDate: '2026-12-17T12:00:00Z'
  },
  {
    id: 'NTF-1010',
    userId: 'SHL-1001',
    message: 'Request REQ-1001 (45 blankets) confirmed and closed.',
    type: 'Delivery Confirmed',
    relatedRecordId: 'REQ-1001',
    isRead: true,
    createdDate: '2026-12-10T17:00:00Z'
  },
  {
    id: 'NTF-1011',
    userId: 'SHL-1001',
    message: '25 blankets allocated for REQ-1002 and dispatched via Volunteer Priya Dharshini.',
    type: 'Blankets Allocated',
    relatedRecordId: 'DEL-1010',
    isRead: false,
    createdDate: '2026-12-17T10:30:00Z'
  },
  {
    id: 'NTF-1012',
    userId: 'SHL-1005',
    message: 'Delivery DEL-1015 (20 blankets) has arrived. Please confirm receipt.',
    type: 'Delivery Awaiting Confirmation',
    relatedRecordId: 'DEL-1015',
    isRead: false,
    createdDate: '2026-12-17T11:45:00Z'
  },
  {
    id: 'NTF-1013',
    userId: 'VOL-1001',
    message: 'You claimed pickup task DEL-1007 (20 blankets) from Tiruchirappalli District.',
    type: 'Volunteer Assigned',
    relatedRecordId: 'DEL-1007',
    isRead: false,
    createdDate: '2026-12-17T10:30:00Z'
  },
  {
    id: 'NTF-1014',
    userId: 'VOL-1001',
    message: 'Delivery DEL-1004 marked successful. Awaiting Salem Community Collection Centre confirmation.',
    type: 'Delivery Awaiting Confirmation',
    relatedRecordId: 'DEL-1004',
    isRead: true,
    createdDate: '2026-12-17T12:00:00Z'
  },
  {
    id: 'NTF-1015',
    userId: 'SHL-1002',
    message: 'Request REQ-1004 partially approved for 60 blankets (20 delivered, 40 allocated).',
    type: 'Request Approved',
    relatedRecordId: 'REQ-1004',
    isRead: false,
    createdDate: '2026-12-16T14:00:00Z'
  },
  {
    id: 'NTF-1016',
    userId: 'SHL-1004',
    message: 'Request REQ-1007 (45 blankets) approved by Chennai Winter Support Centre.',
    type: 'Request Approved',
    relatedRecordId: 'REQ-1007',
    isRead: false,
    createdDate: '2026-12-17T09:30:00Z'
  },
  {
    id: 'NTF-1017',
    userId: 'SHL-1007',
    message: 'Request REQ-1010 was rejected by Coimbatore Blanket Collection Centre.',
    type: 'Request Rejected',
    relatedRecordId: 'REQ-1010',
    isRead: true,
    createdDate: '2026-12-12T09:00:00Z'
  },
  {
    id: 'NTF-1018',
    userId: 'CEN-1002',
    message: 'New donation DON-1025 (36 blankets) from Coimbatore District awaiting volunteer pickup.',
    type: 'Donation Submitted',
    relatedRecordId: 'DON-1025',
    isRead: false,
    createdDate: '2026-12-17T11:25:00Z'
  },
  {
    id: 'NTF-1019',
    userId: 'CEN-1004',
    message: 'New donation DON-1010 (30 blankets) from Chennai District awaiting volunteer pickup.',
    type: 'Donation Submitted',
    relatedRecordId: 'DON-1010',
    isRead: false,
    createdDate: '2026-12-17T10:00:00Z'
  },
  {
    id: 'NTF-1020',
    userId: 'DNR-1004',
    message: 'Your donation DON-1021 (90 blankets) was confirmed by Chennai Winter Support Centre.',
    type: 'Donation Confirmed',
    relatedRecordId: 'DON-1021',
    isRead: true,
    createdDate: '2026-12-15T17:45:00Z'
  }
];
