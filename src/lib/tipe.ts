import type { DurasiKey, Kondisi, Status } from "./konstanta";

export type Harga = Partial<Record<DurasiKey, number>>;

export type Kost = {
  id: string;
  bisnis_id: string;
  nama: string;
  alamat: string | null;
};

export type TipeKamar = {
  id: string;
  kost_id: string;
  nama: string;
  keterangan: string | null;
  deposit: number | null;
  harga: Harga;
  urutan: number;
};

export type Spek = {
  pjg?: number;
  lbr?: number;
  jendela?: string;
  km?: string;
  kloset?: string;
  airPanas?: string;
  ac?: string;
  daya?: string;
  sistemListrik?: string;
  internet?: string;
  kasur?: string;
  perabot?: string[];
  elek?: string[];
};

export type Kamar = {
  id: string;
  kost_id: string;
  tipe_id: string;
  nomor: string;
  lantai: string;
  khusus: string;
  kapasitas: number;
  tambah_orang: number | null;
  harga: Harga;
  deposit: number | null;
  spek: Spek;
  biaya: Record<string, number>;
  status: Status;
  kondisi: Kondisi;
  ket_perbaikan: string | null;
  catatan: string | null;
};
