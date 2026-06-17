import axios from 'axios';

const BASE_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Retry Logic Configuration
 * Automatically retries failed requests with exponential backoff
 * - Only retries network errors and 5xx server errors
 * - Does NOT retry 4xx client errors (validation, auth, etc)
 * - Maximum 3 retry attempts with 1 second base delay
 */
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

const isRetryableError = (error) => {
  // Network errors are retryable
  if (!error.response) {
    return true;
  }

  // Only retry 5xx server errors, not 4xx client errors
  const status = error.response.status;
  return status >= 500;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Request interceptor to track retry count
api.interceptors.request.use((config) => {
  config.retryCount = config.retryCount || 0;
  return config;
});

// Response interceptor for error handling with retry logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    // Check if we should retry
    if (isRetryableError(error) && config.retryCount < MAX_RETRIES) {
      config.retryCount += 1;

      // Exponential backoff: 1s, 2s, 4s
      const delay = RETRY_DELAY * Math.pow(2, config.retryCount - 1);

      console.warn(`API Retry ${config.retryCount}/${MAX_RETRIES} for ${config.url} after ${delay}ms`, {
        error: error.message,
        status: error.response?.status,
      });

      await sleep(delay);

      // Retry the request
      return api(config);
    }

    // Log the final error
    console.error('API Error (No Retries Left):', {
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      url: error.config?.url,
      retries: config.retryCount || 0,
    });

    return Promise.reject(error);
  }
);

// Auth endpoints
export const loginFarmer = (nic, password) => api.post('/farmer/login', { nic, password });
export const loginOwner = (nic, password) => api.post('/owner/login', { nic, password });
export const loginBuyer = (nic, password) => api.post('/buyer/login', { nic, password });

export const registerFarmer = (data) => api.post('/farmer/addNew', data);
export const registerOwner = (data) => api.post('/owner/addNew', data);
export const registerBuyer = (data) => api.post('/buyer/addNew', data);

// Farmer endpoints
export const getFarmerByNIC = (nic) => api.get(`/farmer/${nic}`);
export const getAllFarmers = () => api.get('/farmer/getAll');
export const getUnassignedFarmers = () => api.get('/farmer/unassigned');

// Owner endpoints
export const getOwnerByNIC = (nic) => api.get(`/owner/${nic}`);
export const getAllOwners = () => api.get('/owner/getAll');

// Buyer endpoints
export const getBuyerByNIC = (nic) => api.get(`/buyer/${nic}`);
export const getAllBuyers = () => api.get('/buyer/getAll');

// Farmland endpoints
export const addFarmland = (data) => api.post('/farmland/addNew', data);
export const getAllFarmlands = () => api.get('/farmland/getAll');
export const getFarmlandsByOwnerNIC = (ownerNic) => api.get(`/farmland/owner/${ownerNic}`);
export const getFarmlandsByFarmerNIC = (nic) => api.get(`/farmland/getAll/${nic}`);
export const getCropedFarmlands = (nic) => api.get(`/farmland/croped/${nic}`);
export const getUncropedFarmlands = (nic) => api.get(`/farmland/uncroped/${nic}`);
export const getUnassignedFarmlands = () => api.get('/farmland/noNic');
export const getAssignedFarmlands = () => api.get('/farmland/nic');
export const updateFarmlandCrop = (farmlandId, cropId) => api.put(`/farmland/updateCrop/${farmlandId}/${cropId}`);
export const updateFarmlandFarmer = (farmlandId, farmerNic) => api.put(`/farmland/updateFarmer/${farmlandId}/${farmerNic}`);
export const updateFarmlandIrrigation = (farmlandId, irrigationId) => api.put(`/farmland/updateIrrigation/${farmlandId}/${irrigationId}`);
export const updateFarmlandHarvest = (farmlandId, harvestId) => api.put(`/farmland/updateHarvest/${farmlandId}/${harvestId}`);
export const updateFarmlandStorage = (farmlandId, storageId) => api.put(`/farmland/updateStorage/${farmlandId}/${storageId}`);
export const getDashboardStats = () => api.get('/farmland/stats/dashboard');

// Crop endpoints
export const addCrop = (data) => api.post('/crop/addNew', data);
export const getAllCrops = () => api.get('/crop/getAll');
export const getCropByID = (cropID) => api.get(`/crop/${cropID}`);

// Disease endpoints
export const addDisease = (data) => api.post('/disease/addNew', data);
export const getAllDiseases = () => api.get('/disease/getAll');

// HostCrop endpoints
export const reportDisease = (data) => api.post('/hostcrop/addNew', data);
export const getAllDiseaseReports = () => api.get('/hostcrop/getAll');
export const getDiseaseReportsForFarmland = (farmlandID) => api.get(`/hostcrop/${farmlandID}`);

// Chemical endpoints
export const addChemical = (data) => api.post('/chemical/addNew', data);
export const getAllChemicals = () => api.get('/chemical/getAll');

// Chemical Usage endpoints
export const recordChemicalUsage = (data) => api.post('/chemicalusage/addNew', data);
export const getAllChemicalUsages = () => api.get('/chemicalusage/getAll');
export const getChemicalUsagesForFarmland = (farmlandID) => api.get(`/chemicalusage/${farmlandID}`);

// Machinery endpoints
export const addMachinery = (data) => api.post('/machinery/addNew', data);
export const getAllMachineries = () => api.get('/machinery/getAll');

// Machinery Usage endpoints
export const recordMachineryUsage = (data) => api.post('/machineryusage/addNew', data);
export const getAllMachineryUsages = () => api.get('/machineryusage/getAll');
export const getMachineryUsagesForFarmland = (farmlandID) => api.get(`/machineryusage/${farmlandID}`);

// Irrigation endpoints
export const addIrrigation = (data) => api.post('/irrigation/addNew', data);
export const getAllIrrigations = () => api.get('/irrigation/getAll');

// Harvest endpoints
export const addHarvest = (data) => api.post('/harvest/addNew', data);
export const getAllHarvests = () => api.get('/harvest/getAll');

// Storage endpoints
export const addStorage = (data) => api.post('/storage/addNew', data);
export const getAllStorages = () => api.get('/storage/getAll');

// Weather endpoints
export const recordWeatherData = (data) => api.post('/weather/addNew', data);
export const getWeatherForFarmland = (farmlandID) => api.get(`/weather/${farmlandID}`);

// Soil endpoints
export const recordSoilData = (data) => api.post('/soil/addNew', data);
export const getSoilForFarmland = (farmlandID) => api.get(`/soil/${farmlandID}`);

// Market Listing endpoints
export const addMarketListing = (data) => api.post('/market/addNew', data);
export const getAllMarketListings = () => api.get('/market/getAll');
export const getAvailableListings = () => api.get('/market/available');
export const getFarmerListings = (farmerNIC) => api.get(`/market/farmer/${farmerNIC}`);
export const updateListingStatus = (listingID, status) => api.put(`/market/updateStatus/${listingID}/${status}`);

// Transaction endpoints
export const createTransaction = (data) => api.post('/transaction/addNew', data);
export const getAllTransactions = () => api.get('/transaction/getAll');
export const getBuyerTransactions = (buyerNIC) => api.get(`/transaction/buyer/${buyerNIC}`);

export default api;
