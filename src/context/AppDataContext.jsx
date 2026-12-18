import { createContext, useContext, useState, useCallback } from 'react';
import {
  initializeStore,
  saveAllState,
  resetAllStoreData,
  getSavedAuthUser,
  saveAuthUser
} from '../services/storageService.js';
import { loginWithRoleAndDistrict, registerAccount, updateUserProfile } from '../services/authService.js';
import { submitDonation, confirmDonationReceipt } from '../services/donationService.js';
import { submitShelterRequest, reviewShelterRequest, allocateBlanketsToRequest } from '../services/requestService.js';
import {
  claimDeliveryTask,
  advanceVolunteerDeliveryStatus,
  confirmShelterDeliveryReceipt,
  cancelDeliveryTask
} from '../services/deliveryService.js';
import { markNotificationRead, markAllNotificationsRead } from '../services/notificationService.js';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [state, setState] = useState(() => initializeStore());
  const [currentUser, setCurrentUser] = useState(() => getSavedAuthUser());
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, variant = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-1), { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const commitState = useCallback((nextState) => {
    saveAllState(nextState);
    setState(nextState);
  }, []);

  const login = useCallback(
    ({ role, district }) => {
      const res = loginWithRoleAndDistrict(state, { role, district });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      if (res.state !== state) {
        commitState(res.state);
      }
      saveAuthUser(res.user);
      setCurrentUser(res.user);
      addToast(`Signed in as ${res.user.name} (${res.user.role})`, 'success');
      return res;
    },
    [state, commitState, addToast]
  );

  const register = useCallback(
    (payload) => {
      const res = registerAccount(state, payload);
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      saveAuthUser(res.user);
      setCurrentUser(res.user);
      addToast(`Account created for ${res.user.name}`, 'success');
      return res;
    },
    [state, commitState, addToast]
  );

  const logout = useCallback(() => {
    saveAuthUser(null);
    setCurrentUser(null);
    addToast('Logged out of Blanket Run demo session.', 'info');
  }, [addToast]);

  const saveProfile = useCallback(
    (updatedUser) => {
      const nextState = updateUserProfile(state, updatedUser);
      commitState(nextState);
      saveAuthUser(updatedUser);
      setCurrentUser(updatedUser);
      addToast('Profile updated successfully.', 'success');
      return { ok: true };
    },
    [state, commitState, addToast]
  );

  const createDonation = useCallback(
    (payload) => {
      const res = submitDonation(state, { ...payload, donor: currentUser });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      addToast(`Donation ${res.donation.id} submitted successfully.`, 'success');
      return res;
    },
    [state, currentUser, commitState, addToast]
  );

  const confirmDonation = useCallback(
    (donationId) => {
      const res = confirmDonationReceipt(state, {
        donationId,
        centreId: currentUser?.centreId || currentUser?.id
      });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      addToast(`Receipt confirmed for ${donationId}. Inventory updated.`, 'success');
      return res;
    },
    [state, currentUser, commitState, addToast]
  );

  const createShelterRequest = useCallback(
    (payload) => {
      const res = submitShelterRequest(state, { ...payload, shelter: currentUser });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      addToast(`Request ${res.request.id} submitted successfully.`, 'success');
      return res;
    },
    [state, currentUser, commitState, addToast]
  );

  const reviewRequest = useCallback(
    ({ requestId, decision, approvedQuantity }) => {
      const res = reviewShelterRequest(state, {
        requestId,
        centreId: currentUser?.centreId || currentUser?.id,
        decision,
        approvedQuantity
      });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      addToast(`Request ${requestId} updated (${decision}).`, 'success');
      return res;
    },
    [state, currentUser, commitState, addToast]
  );

  const allocateBlankets = useCallback(
    ({ requestId, quantity }) => {
      const res = allocateBlanketsToRequest(state, {
        requestId,
        centreId: currentUser?.centreId || currentUser?.id,
        quantity
      });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      addToast(
        `Allocated ${quantity} blankets (${res.delivery.id}). Task is now available to volunteers.`,
        'success'
      );
      return res;
    },
    [state, currentUser, commitState, addToast]
  );

  const claimTask = useCallback(
    (deliveryId) => {
      const res = claimDeliveryTask(state, { deliveryId, volunteer: currentUser });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      addToast(`Task ${deliveryId} claimed and added to Active Deliveries.`, 'success');
      return res;
    },
    [state, currentUser, commitState, addToast]
  );

  const advanceDelivery = useCallback(
    ({ deliveryId, nextStatus }) => {
      const res = advanceVolunteerDeliveryStatus(state, {
        deliveryId,
        volunteerId: currentUser?.id,
        nextStatus
      });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      addToast(`Delivery ${deliveryId} updated to ${nextStatus}.`, 'success');
      return res;
    },
    [state, currentUser, commitState, addToast]
  );

  const confirmShelterDelivery = useCallback(
    (deliveryId) => {
      const res = confirmShelterDeliveryReceipt(state, {
        deliveryId,
        shelterId: currentUser?.shelterId || currentUser?.id
      });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      addToast(`Delivery ${deliveryId} confirmed and added to shelter records.`, 'success');
      return res;
    },
    [state, currentUser, commitState, addToast]
  );

  const cancelDelivery = useCallback(
    (deliveryId) => {
      const res = cancelDeliveryTask(state, { deliveryId });
      if (!res.ok) {
        addToast(res.error, 'error');
        return res;
      }
      commitState(res.state);
      addToast(`Delivery ${deliveryId} cancelled.`, 'info');
      return res;
    },
    [state, commitState, addToast]
  );

  const markRead = useCallback(
    (notificationId) => {
      const nextNotifications = markNotificationRead(state.notifications, notificationId);
      commitState({ ...state, notifications: nextNotifications });
    },
    [state, commitState]
  );

  const markAllRead = useCallback(() => {
    if (!currentUser) return;
    const nextNotifications = markAllNotificationsRead(state.notifications, currentUser.id);
    commitState({ ...state, notifications: nextNotifications });
    addToast('All notifications marked as read.', 'info');
  }, [state, currentUser, commitState, addToast]);

  const resetDemoData = useCallback(() => {
    const fresh = resetAllStoreData();
    setState(fresh);
    setCurrentUser(null);
    addToast('Demo data restored to original seed state.', 'success');
  }, [addToast]);

  return (
    <AppDataContext.Provider
      value={{
        state,
        currentUser,
        toasts,
        dismissToast,
        addToast,
        login,
        register,
        logout,
        saveProfile,
        createDonation,
        confirmDonation,
        createShelterRequest,
        reviewRequest,
        allocateBlankets,
        claimTask,
        advanceDelivery,
        confirmShelterDelivery,
        cancelDelivery,
        markRead,
        markAllRead,
        resetDemoData
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
