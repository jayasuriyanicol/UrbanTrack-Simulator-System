import axios from 'axios';
import { API_BUS_URL } from '../constants/appConstants';

export const fetchBusPositions = async () => {
    try {
        const response = await axios.get(`${API_BUS_URL}`);
        return response.data;
    } catch (error) {
        return [];
    }
};