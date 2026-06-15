import type { AdherenceRecord } from '../entities/AdherenceRecord';

export interface AdherenceRepository {
  getByPatient(patientId: string): Promise<AdherenceRecord[]>;
  update(record: AdherenceRecord): Promise<AdherenceRecord>;
}
