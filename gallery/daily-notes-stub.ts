import moment from "moment";
const day = (m: any) => m.format("YYYY-MM-DD");
export const appHasDailyNotesPluginLoaded = () => true, createDailyNote = async () => null, getAllDailyNotes = () => ({}), getDailyNoteSettings = () => ({ format: "YYYY-MM-DD" });
export const getDailyNote = (d: any) => (hasNote(day(d)) ? { path: day(d) } : null), getDateFromFile = (f: any) => { const m = moment(f.basename, "YYYY-MM-DD", true); return m.isValid() ? m : null; };
export const hasNote = (iso: string) => { const n = Number(iso.slice(8)); return iso <= day(moment()) && n % 7 !== 3 && n % 5 !== 0; };
