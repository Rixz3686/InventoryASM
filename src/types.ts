export interface Customer {
  id: string;
  name: string;
  address: string;
  contact: string;
}

export interface Purchase {
  id: string;
  customerId: string;
  date: string; // ISO string
  description: string;
  poNumber: string;
  status: 'Pending' | 'Paid' | 'Cancelled';
  totalPrice: number;
}

export interface User {
  username: string;
  isAuthenticated: boolean;
}
