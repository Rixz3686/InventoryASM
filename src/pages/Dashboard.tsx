import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
} from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { getPurchases } from "../store/localStorage";
import { Purchase } from "../types";

export default function Dashboard() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);

  useEffect(() => {
    setPurchases(getPurchases());
  }, []);

  const salesByDate: Record<string, number> = {};
  purchases.forEach((p) => {
    const d = new Date(p.date).toLocaleDateString();
    salesByDate[d] = (salesByDate[d] || 0) + p.totalPrice;
  });
  
  const trendData = Object.keys(salesByDate)
    .map((date) => ({
      date,
      total: salesByDate[date],
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const statusCount: Record<string, number> = {};
  purchases.forEach((p) => {
    statusCount[p.status] = (statusCount[p.status] || 0) + 1;
  });
  const pieData = Object.keys(statusCount).map((status) => ({
    name: status,
    value: statusCount[status],
  }));

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  const totalRevenue = purchases.reduce((sum, p) => sum + p.totalPrice, 0);
  const avgOrderValue = purchases.length > 0 ? (totalRevenue / purchases.length) : 0;

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: "800", color: 'text.primary' }}>
        Dashboard Overview
      </Typography>

      {/* SUMMARY CARDS USING NATIVE CSS GRID */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography color="textSecondary" sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 1 }}>
              TOTAL REVENUE
            </Typography>
            <Typography variant="h5" sx={{ color: '#2563eb', fontWeight: 800 }}>
              Rp {totalRevenue.toLocaleString("id-ID")}
            </Typography>
          </CardContent>
        </Card>
        
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography color="textSecondary" sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 1 }}>
              TOTAL TRANSACTIONS
            </Typography>
            <Typography variant="h5" sx={{ color: '#0ea5e9', fontWeight: 800 }}>
              {purchases.length} Order
            </Typography>
          </CardContent>
        </Card>

        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography color="textSecondary" sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 1 }}>
              AVERAGE ORDER VALUE
            </Typography>
            <Typography variant="h5" sx={{ color: '#059669', fontWeight: 800 }}>
              Rp {Math.round(avgOrderValue).toLocaleString("id-ID")}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* CHARTS LAYER 1: Full width Sales Trend */}
      <Box sx={{ width: '100%', boxSizing: 'border-box' }}>
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: '#ffffff', width: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
            Sales Trend
          </Typography>
          <div style={{ width: '100%', height: 350, minWidth: 0 }}>
            <ResponsiveContainer width="99%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} tickLine={false} axisLine={false} width={80} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => `Rp ${value.toLocaleString("id-ID")}`}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Line
                  type="monotone"
                  dataKey="total"
                  name="Total Revenue"
                  stroke="#2563eb"
                  strokeWidth={4}
                  dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }}
                  activeDot={{ r: 8, fill: '#1d4ed8' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Paper>
      </Box>

      {/* CHARTS LAYER 2: Pie & Bar side-by-side using CSS Grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' }, gap: 3, width: '100%', boxSizing: 'border-box' }}>
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: '#ffffff', boxSizing: 'border-box', overflow: 'hidden', minWidth: 0 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
            Purchase Status
          </Typography>
          <div style={{ width: '100%', height: 300, minWidth: 0 }}>
            <ResponsiveContainer width="99%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Paper>
        
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: '#ffffff', boxSizing: 'border-box', overflow: 'hidden', minWidth: 0 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
            Total Sales by Date
          </Typography>
          <div style={{ width: '100%', height: 300, minWidth: 0 }}>
            <ResponsiveContainer width="99%" height="100%">
              <BarChart data={trendData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} tickLine={false} axisLine={false} width={80} />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => `Rp ${value.toLocaleString("id-ID")}`}
                />
                <Bar dataKey="total" name="Revenue" fill="#0ea5e9" radius={[6, 6, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Paper>
      </Box>
    </Box>
  );
}
