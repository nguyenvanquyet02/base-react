import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type SidebarState = {
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
};

/** Trạng thái thu gọn sidebar, nhớ giữa các lần mở ứng dụng. */
export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      isOpen: true,
      setOpen: (isOpen) => {
        set({ isOpen });
      },
    }),
    { name: 'sidebar' },
  ),
);
