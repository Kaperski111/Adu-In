// Location coordinates from GPS
export interface Location {
  latitude: number;
  longitude: number;
}

// Input untuk create report baru (auto-generated fields tidak perlu diisi)
export interface CreateReportInput {
  namaPelapor: string;
  judul: string;
  deskripsi: string;
  imageUrl: string;
  location: Location; // Auto-generated dari GPS saat tombol "Lokasi Kamu Sekarang" ditekan
  // Cara set: { latitude: -6.2088, longitude: 106.8456 }
  alamat?: string; // Optional: alamat hasil reverse geocode dari location (contoh: "Jalan Kalimantan Blok B No 133")
  // id, tanggal, status akan auto-generated oleh backend/database
}

// Full report detail untuk display (semua field termasuk auto-generated)
export interface Report {
  id: string; // Auto-generated (UUID atau database ID)
  namaPelapor: string;
  judul: string;
  location: Location; // Koordinat GPS: { latitude: number, longitude: number }
  alamat: string; // Alamat hasil reverse geocode dari location (contoh: "Jalan Kalimantan Blok B No 133")
  tanggal: string; // Auto-generated (ISO string atau formatted date)
  deskripsi: string;
  imageUrl: string;
  status: LaporanStatus; // Auto-generated (default: "PENDING")
}

// Update report input (untuk edit, beberapa field bisa diubah)
export interface UpdateReportInput {
  namaPelapor?: string;
  judul?: string;
  deskripsi?: string;
  status?: LaporanStatus;
  imageUrl?: string;
  // id, tanggal, location biasanya tidak bisa diubah setelah dibuat
}
export interface AccUpdateReportInput {
  namaPelapor?: string;
  judul?: string;
  deskripsi?: string;
  statusLama?: LaporanStatus;
  statusBaru?: LaporanStatus;
  imageUrlLama?: string;
  imageUrlBaru?: string;
  // id, tanggal, location biasanya tidak bisa diubah setelah dibuat
}

export interface AccUpdateReport{
  id: string; // Auto-generated (UUID atau database ID)
  namaPelapor: string;
  judul: string;
  location: Location; // Koordinat GPS: { latitude: number, longitude: number }
  alamat: string; // Alamat hasil reverse geocode dari location (contoh: "Jalan Kalimantan Blok B No 133")
  tanggal: string; // Auto-generated (ISO string atau formatted date)
  deskripsi: string;
  imageUrlLama: string;
  imageUrlBaru: string;
  statusLama: LaporanStatus;
  statusBaru: LaporanStatus;
}

export type LaporanStatus = "PENDING" | "ON PROGRESS" | "DONE";