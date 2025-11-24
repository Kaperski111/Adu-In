export interface ReportDetail {
  id: string;
  namaPelapor: string;
  lokasi: string;
  tanggal: string;
  deskripsi: string;
  imageUrl: string;
  status: LaporanStatus;
}

export type LaporanStatus = "PENDING" | "ON PROGRESS" | "DONE";