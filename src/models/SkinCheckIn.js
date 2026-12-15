export function createSkinCheckIn(data = {}) { return { date: '', period: 'am', photos: {}, observations: {}, notes: '', capturedAt: new Date().toISOString(), ...data }; }
