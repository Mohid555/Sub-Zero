export const INITIAL_INVENTORY = [
  {
    id: 'INV-1001',
    centreId: 'CEN-1001',
    centreName: 'Erode Winter Relief Centre',
    category: 'Heavy Wool Blankets',
    totalReceived: 120,
    reserved: 25,
    dispatched: 45,
    lastUpdated: '2026-12-17T10:00:00Z'
  },
  {
    id: 'INV-1002',
    centreId: 'CEN-1001',
    centreName: 'Erode Winter Relief Centre',
    category: 'Thermal Fleece Quilts',
    totalReceived: 80,
    reserved: 10,
    dispatched: 30,
    lastUpdated: '2026-12-16T15:30:00Z'
  },
  {
    id: 'INV-1003',
    centreId: 'CEN-1002',
    centreName: 'Coimbatore Blanket Collection Centre',
    category: 'Heavy Wool Blankets',
    totalReceived: 240,
    reserved: 40,
    dispatched: 110,
    lastUpdated: '2026-12-17T09:15:00Z'
  },
  {
    id: 'INV-1004',
    centreId: 'CEN-1002',
    centreName: 'Coimbatore Blanket Collection Centre',
    category: 'Cotton Winter Quilts',
    totalReceived: 150,
    reserved: 20,
    dispatched: 60,
    lastUpdated: '2026-12-15T18:00:00Z'
  },
  {
    id: 'INV-1005',
    centreId: 'CEN-1003',
    centreName: 'Salem Community Collection Centre',
    category: 'Heavy Wool Blankets',
    totalReceived: 185,
    reserved: 30,
    dispatched: 85,
    lastUpdated: '2026-12-16T14:20:00Z'
  },
  {
    id: 'INV-1006',
    centreId: 'CEN-1004',
    centreName: 'Chennai Winter Support Centre',
    category: 'Heavy Wool Blankets',
    totalReceived: 420,
    reserved: 60,
    dispatched: 210,
    lastUpdated: '2026-12-17T08:45:00Z'
  },
  {
    id: 'INV-1007',
    centreId: 'CEN-1004',
    centreName: 'Chennai Winter Support Centre',
    category: 'Thermal Fleece Quilts',
    totalReceived: 210,
    reserved: 25,
    dispatched: 95,
    lastUpdated: '2026-12-16T17:45:00Z'
  },
  {
    id: 'INV-1008',
    centreId: 'CEN-1005',
    centreName: 'Madurai Relief Collection Centre',
    category: 'Heavy Wool Blankets',
    totalReceived: 190,
    reserved: 20,
    dispatched: 90,
    lastUpdated: '2026-12-16T16:15:00Z'
  }
];

export const INITIAL_INVENTORY_HISTORY = [
  {
    id: 'INH-1001',
    centreId: 'CEN-1001',
    inventoryId: 'INV-1001',
    action: 'Donation Confirmed',
    referenceId: 'DON-1001',
    quantityChange: 35,
    note: 'Receipt confirmed from Erode District (DON-1001)',
    timestamp: '2026-12-01T16:40:00Z'
  },
  {
    id: 'INH-1002',
    centreId: 'CEN-1001',
    inventoryId: 'INV-1001',
    action: 'Donation Confirmed',
    referenceId: 'DON-1002',
    quantityChange: 18,
    note: 'Self drop-off confirmed from Erode District (DON-1002)',
    timestamp: '2026-12-03T15:10:00Z'
  },
  {
    id: 'INH-1003',
    centreId: 'CEN-1001',
    inventoryId: 'INV-1001',
    action: 'Blankets Allocated',
    referenceId: 'REQ-1001',
    quantityChange: -25,
    note: "Reserved 25 blankets for Hope Children's Shelter (REQ-1001)",
    timestamp: '2026-12-15T11:30:00Z'
  },
  {
    id: 'INH-1004',
    centreId: 'CEN-1001',
    inventoryId: 'INV-1001',
    action: 'Delivery Confirmed',
    referenceId: 'DEL-1003',
    quantityChange: -45,
    note: "Dispatched 45 blankets confirmed by Hope Children's Shelter",
    timestamp: '2026-12-10T17:00:00Z'
  },
  {
    id: 'INH-1005',
    centreId: 'CEN-1002',
    inventoryId: 'INV-1003',
    action: 'Donation Confirmed',
    referenceId: 'DON-1005',
    quantityChange: 60,
    note: 'Receipt confirmed from Coimbatore District (DON-1005)',
    timestamp: '2026-12-02T17:15:00Z'
  },
  {
    id: 'INH-1006',
    centreId: 'CEN-1004',
    inventoryId: 'INV-1006',
    action: 'Donation Confirmed',
    referenceId: 'DON-1009',
    quantityChange: 120,
    note: 'Receipt confirmed from Chennai District (DON-1009)',
    timestamp: '2026-12-05T19:00:00Z'
  }
];
