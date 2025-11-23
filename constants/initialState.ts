
import { AppState } from '../types/models';
import { ThemeMode } from '../types/enums';

export const INITIAL_STATE: AppState = {
  companies: [],
  users: [],
  customers: [],
  transactions: [],
  activeCompanyId: null,
  activeUserId: null,
  themeMode: ThemeMode.LIGHT,
  workingDate: new Date().toISOString(),
};
