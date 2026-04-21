import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Button, Grid as MuiGrid
} from '@mui/material';
const Grid = MuiGrid as any;
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import DownloadIcon from '@mui/icons-material/Download';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { utils, writeFile } from 'xlsx';
import { Purchase, Customer } from '../types';
import { getPurchases, getCustomers } from '../store/localStorage';

dayjs.extend(isBetween);

export default function Reports() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredData, setFilteredData] = useState<Purchase[]>([]);
  
  const [startDate, setStartDate] = useState<Dayjs | null>(dayjs().subtract(1, 'month'));
  const [endDate, setEndDate] = useState<Dayjs | null>(dayjs());

  useEffect(() => {
    const p = getPurchases();
    setPurchases(p);
    setCustomers(getCustomers());
    filterData(p, startDate, endDate);
  }, []); // eslint-disable-line

  useEffect(() => {
    filterData(purchases, startDate, endDate);
  }, [startDate, endDate, purchases]); // eslint-disable-line

  const filterData = (data: Purchase[], start: Dayjs | null, end: Dayjs | null) => {
    if (!start || !end) {
      setFilteredData(data);
      return;
    }
    const filtered = data.filter((item) => {
      const itemDate = dayjs(item.date);
      // Validating inclusive between dates
      return itemDate.isAfter(start.subtract(1, 'day')) && itemDate.isBefore(end.add(1, 'day'));
    });
    // sort by date descending
    filtered.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setFilteredData(filtered);
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Laporan Hasil Pembelian', 14, 22);
    
    doc.setFontSize(11);
    const startDateStr = startDate ? startDate.format('DD/MM/YYYY') : 'Semua';
    const endDateStr = endDate ? endDate.format('DD/MM/YYYY') : 'Semua';
    doc.text(`Periode: ${startDateStr} - ${endDateStr}`, 14, 30);

    const tableColumn = ["Tanggal", "No PO", "Nama Customer", "Deskripsi", "Status", "Total Harga"];
    const tableRows: any[] = [];

    let totalKeseluruhan = 0;

    filteredData.forEach(purchase => {
      const cust = customers.find(c => c.id === purchase.customerId);
      const customerName = cust ? cust.name : purchase.customerId;
      
      const purchaseData = [
        new Date(purchase.date).toLocaleDateString(),
        purchase.poNumber,
        customerName,
        purchase.description.length > 20 ? purchase.description.substring(0,20)+'...' : purchase.description,
        purchase.status,
        `Rp ${purchase.totalPrice.toLocaleString('id-ID')}`
      ];
      
      tableRows.push(purchaseData);
      totalKeseluruhan += purchase.totalPrice;
    });

    tableRows.push([
      { content: 'Total Pendapatan', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold' } },
      { content: `Rp ${totalKeseluruhan.toLocaleString('id-ID')}`, styles: { fontStyle: 'bold' } }
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [25, 118, 210] }
    });

    doc.save(`Laporan_Pembelian_${startDateStr.replace(/\//g,'-')}_sd_${endDateStr.replace(/\//g,'-')}.pdf`);
  };

  const handleExportExcel = () => {
    const tableData: any[] = [];
    let totalKeseluruhan = 0;
    
    filteredData.forEach(purchase => {
      const cust = customers.find(c => c.id === purchase.customerId);
      const customerName = cust ? cust.name : purchase.customerId;
      
      tableData.push({
        Tanggal: dayjs(purchase.date).format('DD/MM/YYYY'),
        'No PO': purchase.poNumber,
        'Nama Customer': customerName,
        Deskripsi: purchase.description,
        Status: purchase.status,
        'Total Harga': purchase.totalPrice
      });
      totalKeseluruhan += purchase.totalPrice;
    });

    tableData.push({
      Tanggal: '',
      'No PO': '',
      'Nama Customer': '',
      Deskripsi: '',
      Status: 'Total Pendapatan',
      'Total Harga': totalKeseluruhan
    });

    const ws = utils.json_to_sheet(tableData);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, "Laporan");

    const startDateStr = startDate ? startDate.format('DD-MM-YYYY') : 'Semua';
    const endDateStr = endDate ? endDate.format('DD-MM-YYYY') : 'Semua';
    writeFile(wb, `Laporan_Pembelian_${startDateStr}_sd_${endDateStr}.xlsx`);
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3 }}>Report Penjualan</Typography>
      
      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={4}>
            <DatePicker
              label="Dari Tanggal"
              value={startDate}
              onChange={(newValue) => setStartDate(newValue)}
              format="DD/MM/YYYY"
              sx={{ width: '100%' }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <DatePicker
              label="Sampai Tanggal"
              value={endDate}
              onChange={(newValue) => setEndDate(newValue)}
              format="DD/MM/YYYY"
              sx={{ width: '100%' }}
            />
          </Grid>
          <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button 
              variant="outlined" 
              color="success" 
              startIcon={<DownloadIcon />}
              onClick={handleExportExcel}
              disabled={filteredData.length === 0}
            >
              Excel
            </Button>
            <Button 
              variant="contained" 
              color="primary" 
              startIcon={<DownloadIcon />}
              onClick={handleDownloadPdf}
              disabled={filteredData.length === 0}
            >
              PDF
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper} elevation={2}>
        <Table>
          <TableHead sx={{ backgroundColor: 'primary.light' }}>
            <TableRow>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Tanggal</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>No PO</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Nama Customer</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Deskripsi</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Total</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredData.map((row) => {
              const custName = customers.find(c => c.id === row.customerId)?.name || row.customerId;
              return (
                <TableRow key={row.id}>
                  <TableCell>{new Date(row.date).toLocaleDateString()}</TableCell>
                  <TableCell>{row.poNumber}</TableCell>
                  <TableCell>{custName}</TableCell>
                  <TableCell>{row.description}</TableCell>
                  <TableCell>{row.status}</TableCell>
                  <TableCell align="right">Rp {row.totalPrice.toLocaleString('id-ID')}</TableCell>
                </TableRow>
              );
            })}
            {filteredData.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center">Tidak ada data pembelian pada periode ini.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
