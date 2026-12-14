import axios from 'axios';
import {getAppUrl} from './utility';

const authApi = axios.create({
  baseURL: `${getAppUrl()}/api/v1`,
  timeout: 15000,
});

export default authApi;
