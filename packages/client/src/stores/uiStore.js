import { create } from 'zustand';

const useUIStore = create(set => ({
  // Theme
  theme: 'light',
  setTheme: theme => set({ theme }),

  // Loading states
  isLoading: false,
  setLoading: isLoading => set({ isLoading }),

  // Notifications
  notifications: [],
  addNotification: notification =>
    set(state => ({
      notifications: [
        ...state.notifications,
        { ...notification, id: Date.now() },
      ],
    })),
  removeNotification: id =>
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== id),
    })),
  clearNotifications: () => set({ notifications: [] }),

  // Modal states
  modals: {
    contact: false,
    login: false,
    register: false,
  },
  openModal: modalName =>
    set(state => ({
      modals: { ...state.modals, [modalName]: true },
    })),
  closeModal: modalName =>
    set(state => ({
      modals: { ...state.modals, [modalName]: false },
    })),
  closeAllModals: () =>
    set({
      modals: {
        contact: false,
        login: false,
        register: false,
      },
    }),
}));

export default useUIStore;
