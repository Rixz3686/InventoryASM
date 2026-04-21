import { Customer, Purchase } from '../types';

// Mock initial data
const initialCustomers: Customer[] = [
  { id: 'CUST-001', name: 'PT Maju Bersama', address: 'Jl. Sudirman No 1', contact: '08123456789' },
  { id: 'CUST-002', name: 'CV Makmur Jaya', address: 'Jl. Thamrin No 2', contact: '08987654321' },
];

const initialPurchases: Purchase[] = [
  {
    id: 'PO-2023-001',
    customerId: 'CUST-001',
    date: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(),
    description: 'Pembelian 10 Unit Laptop',
    poNumber: 'PO-MB-101',
    status: 'Paid',
    totalPrice: 150000000,
  },
  {
    id: 'PO-2023-002',
    customerId: 'CUST-002',
    date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(),
    description: 'Pembelian 5 Unit PC Desktop',
    poNumber: 'PO-MJ-102',
    status: 'Pending',
    totalPrice: 45000000,
  },
];

export const getCustomers = (): Customer[] => {
  const data = localStorage.getItem('customers');
  if (!data) {
    localStorage.setItem('customers', JSON.stringify(initialCustomers));
    return initialCustomers;
  }
  return JSON.parse(data);
};

export const saveCustomer = (customer: Customer) => {
  const customers = getCustomers();
  const existingIndex = customers.findIndex((c) => c.id === customer.id);
  if (existingIndex >= 0) {
    customers[existingIndex] = customer;
  } else {
    customers.push(customer);
  }
  localStorage.setItem('customers', JSON.stringify(customers));
};

export const deleteCustomer = (id: string) => {
  let customers = getCustomers();
  customers = customers.filter(c => c.id !== id);
  localStorage.setItem('customers', JSON.stringify(customers));
}

export const getPurchases = (): Purchase[] => {
  const data = localStorage.getItem('purchases');
  if (!data) {
    localStorage.setItem('purchases', JSON.stringify(initialPurchases));
    return initialPurchases;
  }
  return JSON.parse(data);
};

export const savePurchase = (purchase: Purchase) => {
  const purchases = getPurchases();
  const existingIndex = purchases.findIndex((p) => p.id === purchase.id);
  if (existingIndex >= 0) {
    purchases[existingIndex] = purchase;
  } else {
    purchases.push(purchase);
  }
  localStorage.setItem('purchases', JSON.stringify(purchases));
};

export const deletePurchase = (id: string) => {
  let purchases = getPurchases();
  purchases = purchases.filter(p => p.id !== id);
  localStorage.setItem('purchases', JSON.stringify(purchases));
}
