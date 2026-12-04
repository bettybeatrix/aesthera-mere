/** Appointment data boundary. Browser storage is the prototype source until a backend exists. */
export const APPOINTMENTS_STORAGE_KEY = "aesthera-admin-overview-appointments-v1";
export const APPOINTMENTS_CHANGE_EVENT = "aesthera-admin-appointments-change";

type AppointmentSource = {
  list(): Promise<unknown[] | null>;
  save(records: readonly unknown[]): Promise<void>;
};

const browserSource: AppointmentSource = {
  async list() {
    const raw = window.localStorage.getItem(APPOINTMENTS_STORAGE_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Saved appointments have an unexpected format.");
    return parsed;
  },
  async save(records) {
    window.localStorage.setItem(APPOINTMENTS_STORAGE_KEY, JSON.stringify(records));
    window.dispatchEvent(new Event(APPOINTMENTS_CHANGE_EVENT));
  },
};

export const listAppointmentRecords = () => browserSource.list();
export const saveAppointmentRecords = (records: readonly unknown[]) => browserSource.save(records);
