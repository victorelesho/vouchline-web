/** What gives an investor read access to a transaction (R4). Only the Vouchline owner changes one. */
export interface Agreement {
  _id: string;
  _transactionId: string;
  _investorOrganizationId: string;
  investorName: string;
  reference: string;
  startDate: string;
  version: number;
}

export interface CreateAgreement {
  _investorOrganizationId: string;
  reference: string;
  startDate: string;
}

export interface UpdateAgreement {
  version: number;
  reference?: string;
  startDate?: string;
}
