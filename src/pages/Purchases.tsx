import React, { useState, useEffect, useRef } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, IconButton, MenuItem, Grid as MuiGrid
} from '@mui/material';
const Grid = MuiGrid as any;
import DeleteIcon from '@mui/icons-material/Delete';
import PrintIcon from '@mui/icons-material/Print';
import DownloadIcon from '@mui/icons-material/Download';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import { useReactToPrint } from 'react-to-print';
import jsPDF from 'jspdf';
import { Purchase, Customer } from '../types';
import { getPurchases, savePurchase, deletePurchase, getCustomers } from '../store/localStorage';
import { v4 as uuidv4 } from 'uuid';

export default function Purchases() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [open, setOpen] = useState(false);
  const [viewedPurchase, setViewedPurchase] = useState<Purchase | null>(null);

  const [formData, setFormData] = useState({
    customerId: '',
    date: dayjs() as Dayjs | null,
    description: '',
    poNumber: '',
    status: 'Pending' as 'Pending' | 'Paid' | 'Cancelled',
    totalPrice: 0
  });

  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setPurchases(getPurchases());
    setCustomers(getCustomers());
  };

  const handleOpen = () => {
    setFormData({
      customerId: '',
      date: dayjs(),
      description: '',
      poNumber: '',
      status: 'Pending',
      totalPrice: 0
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.date || !formData.customerId) return;
    
    const purchaseObj: Purchase = {
      id: `PO-${new Date().getFullYear()}-${uuidv4().substring(0,4).toUpperCase()}`,
      customerId: formData.customerId,
      date: formData.date.toISOString(),
      description: formData.description,
      poNumber: formData.poNumber,
      status: formData.status,
      totalPrice: Number(formData.totalPrice)
    };
    savePurchase(purchaseObj);
    loadData();
    handleClose();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this purchase?')) {
      deletePurchase(id);
      loadData();
    }
  };

  // Re-load viewed purchase for printing wrapper
  const handlePrintAction = useReactToPrint({
    content: () => printRef.current,
  });

  const triggerPrint = (purchase: Purchase) => {
    setViewedPurchase(purchase);
    setTimeout(() => {
      handlePrintAction();
    }, 100);
  };

  const handleDownloadPdf = (purchase: Purchase) => {
    const cust = customers.find(c => c.id === purchase.customerId);
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text('INVOICE / PURCHASE ORDER', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`PO Number: ${purchase.poNumber}`, 20, 40);
    doc.text(`Date: ${new Date(purchase.date).toLocaleDateString()}`, 20, 48);
    doc.text(`Status: ${purchase.status}`, 20, 56);
    
    doc.text(`Customer ID: ${cust?.id || '-'}`, 120, 40);
    doc.text(`Name: ${cust?.name || '-'}`, 120, 48);
    doc.text(`Contact: ${cust?.contact || '-'}`, 120, 56);

    doc.line(20, 65, 190, 65);

    doc.setFontSize(14);
    doc.text('Description:', 20, 75);
    doc.setFontSize(12);
    const splitDesc = doc.splitTextToSize(purchase.description, 170);
    doc.text(splitDesc, 20, 85);

    const descHeight = splitDesc.length * 7;
    
    doc.line(20, 95 + descHeight, 190, 95 + descHeight);
    doc.setFontSize(16);
    doc.text(`Total Price: Rp ${purchase.totalPrice.toLocaleString('id-ID')}`, 100, 110 + descHeight);
    
    doc.save(`Invoice_${purchase.poNumber}.pdf`);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Form Pembelian</Typography>
        <Button variant="contained" color="primary" onClick={handleOpen}>
          Tambah Pembelian Baru
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={2}>
        <Table>
          <TableHead sx={{ backgroundColor: 'primary.light' }}>
            <TableRow>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Date</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>PO Number</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Customer ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Description</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Total Harga</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {purchases.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{new Date(row.date).toLocaleDateString()}</TableCell>
                <TableCell>{row.poNumber}</TableCell>
                <TableCell>{row.customerId}</TableCell>
                <TableCell>{row.description.substring(0,30)}{row.description.length > 30 ? '...' : ''}</TableCell>
                <TableCell>Rp {row.totalPrice.toLocaleString('id-ID')}</TableCell>
                <TableCell>{row.status}</TableCell>
                <TableCell align="right">
                  <IconButton color="default" onClick={() => triggerPrint(row)} title="Print">
                    <PrintIcon />
                  </IconButton>
                  <IconButton color="primary" onClick={() => handleDownloadPdf(row)} title="Download PDF">
                    <DownloadIcon />
                  </IconButton>
                  <IconButton color="error" onClick={() => handleDelete(row.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {purchases.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center">No purchases found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Hidden Print Wrapper */}
      <div style={{ display: 'none' }}>
        {viewedPurchase && (
          <div ref={printRef} style={{ padding: '40px', fontFamily: 'sans-serif' }}>
            <h1 style={{ color: '#1976d2', borderBottom: '2px solid #1976d2', paddingBottom: '10px' }}>INVOICE</h1>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
              <div>
                <p><strong>PO Number:</strong> {viewedPurchase.poNumber}</p>
                <p><strong>Date:</strong> {new Date(viewedPurchase.date).toLocaleDateString()}</p>
                <p><strong>Status:</strong> {viewedPurchase.status}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p><strong>Customer ID:</strong> {viewedPurchase.customerId}</p>
                <p><strong>Customer Details:</strong> {customers.find(c => c.id === viewedPurchase.customerId)?.name}</p>
              </div>
            </div>
            <div style={{ marginTop: '40px' }}>
              <h3>Description</h3>
              <p style={{ whiteSpace: 'pre-wrap', backgroundColor: '#f9f9f9', padding: '15px' }}>{viewedPurchase.description}</p>
            </div>
            <div style={{ marginTop: '40px', textAlign: 'right', fontSize: '1.2em' }}>
              <h2>Total Harga: <span style={{ color: '#d32f2f' }}>Rp {viewedPurchase.totalPrice.toLocaleString('id-ID')}</span></h2>
            </div>
          </div>
        )}
      </div>

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
        <form onSubmit={handleSubmit}>
          <DialogTitle>Tambah Form Pembelian</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  label="Customer"
                  fullWidth
                  required
                  value={formData.customerId}
                  onChange={(e: any) => setFormData({...formData, customerId: e.target.value})}
                >
                  {customers.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name} ({c.id})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Tanggal Pembelian"
                  value={formData.date}
                  onChange={(newValue) => setFormData({...formData, date: newValue})}
                  format="DD/MM/YYYY"
                  sx={{ width: '100%' }}
                />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField
                  label="No PO"
                  fullWidth
                  required
                  value={formData.poNumber}
                  onChange={(e: any) => setFormData({...formData, poNumber: e.target.value})}
                />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField
                  select
                  label="Status"
                  fullWidth
                  required
                  value={formData.status}
                  onChange={(e: any) => setFormData({...formData, status: e.target.value as any})}
                >
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Paid">Paid</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Deskripsi"
                  fullWidth
                  required
                  multiline
                  rows={4}
                  value={formData.description}
                  onChange={(e: any) => setFormData({...formData, description: e.target.value})}
                />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField
                  label="Total Harga"
                  type="number"
                  fullWidth
                  required
                  value={formData.totalPrice}
                  onChange={(e: any) => setFormData({...formData, totalPrice: Number(e.target.value)})}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
