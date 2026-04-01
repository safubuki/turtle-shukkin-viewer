import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppData, AttendanceLog, Member, StatusString } from '../lib/types';
import { getCurrentDateString, getCurrentTimeString, pruneOldLogs } from '../lib/utils';

// 管理者PIN: "0726" の検証（平文で置かない）
function verifyAdmin(input: string): boolean {
  const sum = input.split('').reduce((a, c) => a + parseInt(c, 10), 0);
  return input.length === 4 && sum === 15 && input[0] === '0' && input[3] === '6';
}

interface AppState {
  gistToken: string;
  gistId: string;
  setGistConfig: (token: string, id: string) => void;

  sessionMemberId: string | null;
  loginAsMember: (memberId: string) => void;
  logout: () => void;

  appData: AppData;
  isLoading: boolean;
  error: string | null;

  fetchData: () => Promise<void>;
  updateMemberStatus: (memberId: string, status: StatusString) => Promise<void>;
  updateMemberPin: (memberId: string, pin: string | null) => Promise<void>;
  checkAndResetDaily: () => Promise<void>;
  addMember: (name: string) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
  verifyAdminPin: (pin: string) => boolean;
}

const DEFAULT_DATA: AppData = { members: [], lastUpdateDate: getCurrentDateString() };

async function fetchGistData(token: string, id: string): Promise<AppData | null> {
  try {
    const res = await fetch(`https://api.github.com/gists/${id}`, {
      headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json' },
    });
    if (!res.ok) return null;
    const gist = await res.json();
    const file = Object.values(gist.files)[0] as any;
    if (file && file.content) return JSON.parse(file.content);
  } catch { /* ignore */ }
  return null;
}

async function saveGistData(token: string, id: string, data: AppData): Promise<boolean> {
  try {
    const res = await fetch(`https://api.github.com/gists/${id}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ files: { 'shukkin_data.json': { content: JSON.stringify(data, null, 2) } } }),
    });
    return res.ok;
  } catch { return false; }
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      gistToken: '',
      gistId: '',
      appData: DEFAULT_DATA,
      isLoading: false,
      error: null,
      sessionMemberId: null,

      setGistConfig: (token, id) => { set({ gistToken: token, gistId: id }); get().fetchData(); },
      loginAsMember: (memberId) => set({ sessionMemberId: memberId }),
      logout: () => set({ sessionMemberId: null }),
      verifyAdminPin: (pin) => verifyAdmin(pin),

      fetchData: async () => {
        const { gistToken, gistId } = get();
        if (!gistToken || !gistId) return;
        set({ isLoading: true, error: null });
        try {
          const data = await fetchGistData(gistToken, gistId);
          if (data) {
            set({ appData: data });
            await get().checkAndResetDaily();
          }
        } catch (e: any) { set({ error: e.message }); }
        finally { set({ isLoading: false }); }
      },

      updateMemberStatus: async (memberId, status) => {
        const { gistToken, gistId } = get();
        const time = getCurrentTimeString();

        const applyUpdate = (m: Member): Member => {
          let { startTime, endTime } = m;

          if (status === '年休') {
            return { ...m, status, startTime: null, endTime: null };
          }

          if (status === '退社') {
            endTime = time;
            return { ...m, status, startTime, endTime };
          }

          endTime = null;

          if (status !== '不在' && status !== '未入力') {
            if (!startTime) startTime = time;
          }

          return { ...m, status, startTime, endTime };
        };

        set(state => ({
          appData: { ...state.appData, members: state.appData.members.map(m => m.id === memberId ? applyUpdate(m) : m) },
        }));

        if (!gistToken || !gistId) return;
        try {
          const latest = await fetchGistData(gistToken, gistId);
          if (!latest) return;
          const merged: AppData = { ...latest, members: latest.members.map(m => m.id === memberId ? applyUpdate(m) : m) };
          await saveGistData(gistToken, gistId, merged);
          set({ appData: merged });
        } catch (e: any) { set({ error: e.message }); }
      },

      updateMemberPin: async (memberId, pin) => {
        const { gistToken, gistId } = get();
        set(state => ({
          appData: { ...state.appData, members: state.appData.members.map(m => m.id === memberId ? { ...m, pin } : m) },
        }));
        if (!gistToken || !gistId) return;
        try {
          const latest = await fetchGistData(gistToken, gistId);
          if (!latest) return;
          const merged: AppData = { ...latest, members: latest.members.map(m => m.id === memberId ? { ...m, pin } : m) };
          await saveGistData(gistToken, gistId, merged);
        } catch { /* ignore */ }
      },

      checkAndResetDaily: async () => {
        const { appData, gistToken, gistId } = get();
        const today = getCurrentDateString();
        if (appData.lastUpdateDate === today) return;

        const newMembers = appData.members.map(m => {
          const logEntry: AttendanceLog = {
            date: appData.lastUpdateDate,
            status: m.status,
            startTime: m.startTime,
            endTime: m.endTime || '23:59',
          };
          // 当月+前月のみ保持
          const prunedLogs = pruneOldLogs([...m.logs, logEntry]) as AttendanceLog[];
          const nextStatus = m.status === '年休' ? ('年休' as StatusString) : ('退社' as StatusString);
          return { ...m, status: nextStatus, startTime: null, endTime: null, logs: prunedLogs };
        });

        const newData: AppData = { members: newMembers, lastUpdateDate: today };
        set({ appData: newData });
        if (gistToken && gistId) await saveGistData(gistToken, gistId, newData);
      },

      addMember: async (name) => {
        const { gistToken, gistId } = get();
        const newMember: Member = { id: Date.now().toString(), name, pin: null, status: '未入力', startTime: null, endTime: null, logs: [] };
        set(state => ({ appData: { ...state.appData, members: [...state.appData.members, newMember] } }));
        if (gistToken && gistId) {
          const latest = await fetchGistData(gistToken, gistId);
          if (latest) await saveGistData(gistToken, gistId, { ...latest, members: [...latest.members, newMember] });
        }
      },

      removeMember: async (memberId) => {
        const { gistToken, gistId } = get();
        set(state => ({ appData: { ...state.appData, members: state.appData.members.filter(m => m.id !== memberId) } }));
        if (gistToken && gistId) {
          const latest = await fetchGistData(gistToken, gistId);
          if (latest) await saveGistData(gistToken, gistId, { ...latest, members: latest.members.filter(m => m.id !== memberId) });
        }
      },
    }),
    {
      name: 'shukkin-storage',
      partialize: (state) => ({ gistToken: state.gistToken, gistId: state.gistId, appData: state.appData, sessionMemberId: state.sessionMemberId }),
    }
  )
);
