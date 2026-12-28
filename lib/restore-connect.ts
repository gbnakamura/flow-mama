export const restoreConnectEvent = {
  // The database ID predates the change to Thursday 14 January.
  slug: "restore-connect-2027-01-15",
  pricePence: 2000,
  capacity: 14,
} as const;

export const restoreConnectPrice = `£${restoreConnectEvent.pricePence / 100}`;
