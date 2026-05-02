import axios from 'axios';
import { API_LINES_URL } from '../constants/appConstants';

export const fetchLinee = async () => {
    try {
        const response = await axios.get(`${API_LINES_URL}`);
        return response.data;
    } catch (error) {
        return [];
    }
};