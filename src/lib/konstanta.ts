// Pilihan yang sama dengan prototipe HEIS Kost.

export const DURASI = [
  { key: "harian", label: "Harian", satuan: "/malam" },
  { key: "mingguan", label: "Mingguan", satuan: "/minggu" },
  { key: "bulanan", label: "Bulanan", satuan: "/bulan" },
  { key: "enam", label: "6 bulanan", satuan: "/6 bln" },
  { key: "tahunan", label: "Tahunan", satuan: "/tahun" },
] as const;
export type DurasiKey = (typeof DURASI)[number]["key"];

export const BIAYA = [
  { key: "listrik", label: "Listrik", contoh: 150000 },
  { key: "air", label: "Air", contoh: 50000 },
  { key: "wifi", label: "WiFi", contoh: 50000 },
  { key: "sampah", label: "Sampah / kebersihan", contoh: 25000 },
  { key: "parkir", label: "Parkir", contoh: 50000 },
  { key: "laundry", label: "Laundry", contoh: 100000 },
] as const;

export const KHUSUS = ["Campur", "Putra", "Putri", "Pasutri"] as const;

export const KONDISI = [
  { key: "normal", label: "Normal" },
  { key: "perbaikan", label: "Perbaikan" },
  { key: "nonaktif", label: "Tidak disewakan" },
] as const;
export type Kondisi = (typeof KONDISI)[number]["key"];

export const STATUS = [
  { key: "kosong", label: "Kosong" },
  { key: "terisi", label: "Terisi" },
  { key: "booking", label: "Booking" },
] as const;
export type Status = (typeof STATUS)[number]["key"];

export const PERABOT_DEF = ["Lemari", "Meja", "Kursi", "Rak", "Cermin", "Bantal & sprei"];
export const ELEK_DEF = ["TV", "Kulkas", "Dispenser"];

// Pilihan spesifikasi: [nilai, label]. Nilai "" = tidak ada / tidak diisi.
export const SPEK_PILIHAN = {
  jendela: [["", "Tidak ada"], ["Ke luar / jalan", "Ke luar / jalan"], ["Ke lorong", "Ke lorong"], ["Ke taman", "Ke taman"]],
  km: [["Dalam", "Dalam"], ["Luar", "Luar"]],
  kloset: [["", "—"], ["Duduk", "Duduk"], ["Jongkok", "Jongkok"]],
  airPanas: [["", "Tidak ada"], ["Listrik", "Water heater listrik"], ["Gas", "Water heater gas"], ["Surya", "Water heater tenaga surya"]],
  ac: [["", "Tidak ada"], ["Kipas angin", "Kipas angin"], ["AC ½ PK", "AC ½ PK"], ["AC ¾ PK", "AC ¾ PK"], ["AC 1 PK", "AC 1 PK"]],
  daya: [["", "—"], ["450 W", "450 W"], ["900 W", "900 W"], ["1300 W", "1300 W"], ["2200 W", "2200 W"]],
  sistemListrik: [["", "—"], ["Token sendiri", "Token sendiri"], ["Meteran (ditagih)", "Meteran (ditagih)"], ["Termasuk sewa", "Termasuk sewa"]],
  internet: [["", "Tidak ada"], ["WiFi bersama", "WiFi bersama"], ["WiFi khusus kamar", "WiFi khusus kamar"]],
  kasur: [["", "—"], ["Single (90×200)", "Single (90×200)"], ["Double (120×200)", "Double (120×200)"], ["Queen (160×200)", "Queen (160×200)"], ["King (180×200)", "King (180×200)"]],
} as const satisfies Record<string, readonly (readonly [string, string])[]>;

export type SpekSelectKey = keyof typeof SPEK_PILIHAN;
