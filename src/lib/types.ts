export type StatusString = '未入力' | '出社' | '在宅' | '出張' | '年休' | '退社' | '不在';

export interface AttendanceLog {
  date: string; // YYYY-MM-DD
  status: StatusString;
  startTime: string | null;
  endTime: string | null;
}

export interface Member {
  id: string;
  name: string;
  pin: string | null; // 初期はnull, ユーザーが設定する
  status: StatusString;
  startTime: string | null; // HH:mm
  endTime: string | null;   // HH:mm
  logs: AttendanceLog[];
}

export interface AppData {
  members: Member[];
  lastUpdateDate: string; // YYYY-MM-DD
}
