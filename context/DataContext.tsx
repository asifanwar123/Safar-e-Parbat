
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { TourPackage, TravelHistoryItem, Comment, CloudData, VisitorLog } from '../types';
import { PACKAGES, INITIAL_HISTORY, JSONBIN_BIN_ID, JSONBIN_API_KEY } from '../constants';

interface DataContextType {
  packages: TourPackage[];
  history: TravelHistoryItem[];
  comments: Comment[];
  visitorLogs: VisitorLog[];
  isLoading: boolean;
  saveStatus: 'idle' | 'saving' | 'saved' | 'saved-local' | 'error';
  isAdminAuthenticated: boolean;
  
  // Actions
  addPackage: (pkg: TourPackage) => Promise<void>;
  updatePackage: (pkg: TourPackage) => Promise<void>;
  deletePackage: (id: string) => Promise<void>;
  addHistory: (item: TravelHistoryItem) => Promise<void>;
  updateHistory: (item: TravelHistoryItem) => Promise<void>;
  deleteHistory: (id: string) => Promise<void>;
  addComment: (comment: Comment) => Promise<void>;
  deleteComment: (id: number) => Promise<void>;
  logVisitor: (log: VisitorLog) => Promise<void>;
  adminLogin: (pin: string) => boolean;
  adminLogout: () => void;
  
  // Utility
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'safar_data_v3';
const CORRECT_ADMIN_PIN = "8885072";

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [packages, setPackages] = useState<TourPackage[]>(PACKAGES);
  const [history, setHistory] = useState<TravelHistoryItem[]>(INITIAL_HISTORY);
  const [comments, setComments] = useState<Comment[]>([]);
  const [visitorLogs, setVisitorLogs] = useState<VisitorLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'saved-local' | 'error'>('idle');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(
    () => typeof window !== 'undefined' && sessionStorage.getItem('safar_admin_auth') === 'true'
  );

  const adminLogin = (pin: string): boolean => {
    if (pin === CORRECT_ADMIN_PIN) {
      setIsAdminAuthenticated(true);
      sessionStorage.setItem('safar_admin_auth', 'true');
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem('safar_admin_auth');
  };

  // Cast to string to prevent TS error about comparison with literal types
  const isConfigured = (JSONBIN_BIN_ID as string) !== "REPLACE_WITH_YOUR_BIN_ID" && (JSONBIN_API_KEY as string) !== "REPLACE_WITH_YOUR_API_KEY";

  // Load Data (Hybrid: Cloud -> Local -> Default)
  const fetchData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    let loaded = false;

    // 1. Try Cloud First (if configured)
    if (isConfigured) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);
        // Add timestamp to prevent caching
        const response = await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}/latest?t=${Date.now()}`, {
          headers: { 
              'X-Master-Key': JSONBIN_API_KEY,
              'Cache-Control': 'no-cache'
          },
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          const record = data.record;
          if (record) {
            updateState(record);
            
            // Sync Cloud data to LocalStorage for backup
            try {
              localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(record));
            } catch (e) {
              // LocalStorage catch
            }
            loaded = true;
          }
        }
      } catch (error) {
        // Graceful silent fallback to local storage
      }
    }

    // 2. Fallback to LocalStorage if Cloud failed or not configured
    if (!loaded) {
        try {
          const local = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (local) {
              const parsed = JSON.parse(local);
              updateState(parsed);
          }
        } catch (e) {
          // Fallback catch
        }
    }
    
    if (!silent) setIsLoading(false);
  };

  const updateState = (record: any) => {
      // Handle legacy structure (array of comments) vs new structure (CloudData)
      if (Array.isArray(record)) {
           setComments(record);
      } else if (record && typeof record === 'object') {
           if (record.packages && Array.isArray(record.packages)) setPackages(record.packages);
           if (record.history && Array.isArray(record.history)) {
                // Ensure all default INITIAL_HISTORY items are loaded by merging them in
                const mergedHistory = [...record.history];
                INITIAL_HISTORY.forEach(initItem => {
                    if (!mergedHistory.some(existing => existing.id === initItem.id)) {
                        mergedHistory.push(initItem);
                    }
                });
                mergedHistory.sort((a, b) => a.id.localeCompare(b.id));
                setHistory(mergedHistory);
           } else {
                setHistory(INITIAL_HISTORY);
           }
           if (record.comments && Array.isArray(record.comments)) setComments(record.comments);
           if (record.visitorLogs && Array.isArray(record.visitorLogs)) setVisitorLogs(record.visitorLogs);
      }
  };

  useEffect(() => {
    fetchData();
    // Polling every 15 seconds to sync data smoothly
    const pollInterval = setInterval(() => {
      fetchData(true);
    }, 15000);
    return () => clearInterval(pollInterval);
  }, []);

  // Helper to save everything
  const saveData = async (newData: CloudData) => {
    setSaveStatus('saving');
    
    // 1. Always Save to LocalStorage (Instant)
    try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newData));
    } catch (e) {
        // Local storage save catch
    }

    // 2. Try Save to Cloud
    if (!isConfigured) {
       setSaveStatus('saved-local');
       setTimeout(() => setSaveStatus('idle'), 2000);
       return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const response = await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Master-Key': JSONBIN_API_KEY
        },
        body: JSON.stringify(newData),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      if(response.ok) {
          setSaveStatus('saved');
      } else {
          setSaveStatus('saved-local'); // Fallback status
      }
    } catch (error) {
      setSaveStatus('saved-local'); // Graceful fallback
    } finally {
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };

  const addPackage = async (pkg: TourPackage) => {
    const newPackages = [pkg, ...packages];
    setPackages(newPackages);
    await saveData({ packages: newPackages, history, comments, visitorLogs });
  };

  const updatePackage = async (updatedPkg: TourPackage) => {
    const newPackages = packages.map(p => p.id === updatedPkg.id ? updatedPkg : p);
    setPackages(newPackages);
    await saveData({ packages: newPackages, history, comments, visitorLogs });
  };

  const deletePackage = async (id: string) => {
    const newPackages = packages.filter(p => p.id !== id);
    setPackages(newPackages);
    await saveData({ packages: newPackages, history, comments, visitorLogs });
  };

  const addHistory = async (item: TravelHistoryItem) => {
    const newHistory = [item, ...history];
    setHistory(newHistory);
    await saveData({ packages, history: newHistory, comments, visitorLogs });
  };

  const updateHistory = async (updatedItem: TravelHistoryItem) => {
    const newHistory = history.map(h => h.id === updatedItem.id ? updatedItem : h);
    setHistory(newHistory);
    await saveData({ packages, history: newHistory, comments, visitorLogs });
  };

  const deleteHistory = async (id: string) => {
    const newHistory = history.filter(h => h.id !== id);
    setHistory(newHistory);
    await saveData({ packages, history: newHistory, comments, visitorLogs });
  };

  const addComment = async (comment: Comment) => {
    const newComments = [comment, ...comments];
    setComments(newComments);
    await saveData({ packages, history, comments: newComments, visitorLogs });
  };

  const deleteComment = async (id: number) => {
    const newComments = comments.filter(c => c.id !== id);
    setComments(newComments);
    await saveData({ packages, history, comments: newComments, visitorLogs });
  };

  const logVisitor = async (log: VisitorLog) => {
     if (visitorLogs.length > 0 && visitorLogs[0].ip === log.ip) {
        return; 
     }
     const newLogs = [log, ...visitorLogs].slice(0, 100);
     setVisitorLogs(newLogs);
     // Don't await visitor logs to prevent UI lag
     saveData({ packages, history, comments, visitorLogs: newLogs });
  };

  return (
    <DataContext.Provider value={{
      packages,
      history,
      comments,
      visitorLogs,
      isLoading,
      saveStatus,
      isAdminAuthenticated,
      addPackage,
      updatePackage,
      deletePackage,
      addHistory,
      updateHistory,
      deleteHistory,
      addComment,
      deleteComment,
      logVisitor,
      adminLogin,
      adminLogout,
      refreshData: () => fetchData(false)
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
