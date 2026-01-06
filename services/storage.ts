
import { Product } from '../types';

const STORAGE_KEY = 'super_namliya_products';
const RESTORE_INFO_KEY = 'super_namliya_restore_info';

export interface RestoreInfo {
  restoredAt: number;
  backupDate: number;
  itemCount: number;
}

export const storageService = {
  getProducts: (): Product[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error loading products', error);
      return [];
    }
  },

  saveProducts: (products: Product[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch (error) {
      console.error('Error saving products', error);
      throw new Error('فشل حفظ البيانات في الذاكرة المحلية');
    }
  },

  saveRestoreInfo: (info: RestoreInfo) => {
    try {
      localStorage.setItem(RESTORE_INFO_KEY, JSON.stringify(info));
    } catch (error) {
      console.error('Error saving restore info', error);
    }
  },

  getRestoreInfo: (): RestoreInfo | null => {
    try {
      const data = localStorage.getItem(RESTORE_INFO_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      return null;
    }
  },

  clearAll: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(RESTORE_INFO_KEY);
    } catch (error) {
      console.error('Error clearing storage', error);
    }
  }
};
