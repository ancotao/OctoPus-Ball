import type { VenueZone } from '../types';
import { mockVenueZones } from '../data/mock-venue';

export async function getVenueZones(): Promise<VenueZone[]> {
  return [...mockVenueZones];
}

export async function getZoneById(id: string): Promise<VenueZone | undefined> {
  return mockVenueZones.find((z) => z.id === id);
}
