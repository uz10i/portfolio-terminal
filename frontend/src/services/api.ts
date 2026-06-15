import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Owners ---
export const getOwners = () => api.get('/owners/');
export const createOwner = (data: { name: string }) => api.post('/owners/', data);
export const deleteOwner = (id: number) => api.delete(`/owners/${id}`);

// --- Lots ---
export const getLots = (ownerId?: number) => 
  api.get('/lots/', { params: ownerId ? { owner_id: ownerId } : {} });
export const createLot = (data: any) => api.post('/lots/', data);
export const updateLot = (id: number, data: any) => api.put(`/lots/${id}`, data);
export const deleteLot = (id: number) => api.delete(`/lots/${id}`);

// --- Portfolio ---
export const getPortfolioSummary = (ownerId?: number) =>
  api.get('/portfolio/summary', { params: ownerId ? { owner_id: ownerId } : {} });
export const getDashboard = () => api.get('/portfolio/dashboard');
export const getFxRate = (from: string = 'USD', to: string = 'EUR') =>
  api.get('/portfolio/fx-rate', { params: { from_curr: from, to_curr: to } });

// --- Analyses ---
export const getAnalyses = () => api.get('/analyses/');
export const getAnalysis = (id: number) => api.get(`/analyses/${id}`);
export const getAnalysisByTicker = (ticker: string) => api.get(`/analyses/ticker/${ticker}`);
export const createAnalysis = (data: any) => api.post('/analyses/', data);
export const updateAnalysis = (id: number, data: any) => api.put(`/analyses/${id}`, data);
export const deleteAnalysis = (id: number) => api.delete(`/analyses/${id}`);

// --- Watchlist ---
export const getWatchlist = () => api.get('/watchlist/');
export const getWatchlistWithPrices = () => api.get('/watchlist/with-prices');
export const addToWatchlist = (data: any) => api.post('/watchlist/', data);
export const removeFromWatchlist = (id: number) => api.delete(`/watchlist/${id}`);

// --- News ---
export const getNewsSources = () => api.get('/news/sources');
export const addNewsSource = (data: any) => api.post('/news/sources', data);
export const deleteNewsSource = (id: number) => api.delete(`/news/sources/${id}`);
export const getNewsItems = (ticker?: string) =>
  api.get('/news/items', { params: ticker ? { ticker } : {} });
export const getAlerts = () => api.get('/news/alerts');

// --- Instruments ---
export const getInstruments = () => api.get('/instruments/');
export const createInstrument = (data: any) => api.post('/instruments/', data);
export const updateInstrument = (id: number, data: any) => api.put(`/instruments/${id}`, data);
export const deleteInstrument = (id: number) => api.delete(`/instruments/${id}`);

export default api;
