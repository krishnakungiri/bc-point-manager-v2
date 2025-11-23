
export enum TransactionType {
  CASH_IN = 'CASH_IN',
  CASH_OUT = 'CASH_OUT',
}

export enum TransactionCategory {
  DMT = 'DMT', // Domestic Money Transfer (Customer gives Cash -> Agent sends Bank)
  AEPS = 'AEPS', // Withdrawal (Agent gets Bank -> Agent gives Cash)
  GENERAL = 'GENERAL', // Manual adjustments
}

export enum ThemeMode {
  LIGHT = 'light',
  DARK = 'dark',
}
