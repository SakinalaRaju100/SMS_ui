import React from 'react';
import { Box, Card, CardContent, Typography, Chip, Table, TableBody, TableCell, TableHead, TableRow, TableContainer, LinearProgress, Grid } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { studentAPI } from '@/api/client';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';

export default function StudentFees() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['student-full', user?._id],
    queryFn: () => studentAPI.getFullData(user?._id),
    enabled: !!user?._id,
  });
  const fees = data?.data?.data?.fees;
  const feeRecords = fees?.records || [];

  if (isLoading) return <Typography>Loading...</Typography>;

  const paidPct = fees?.totalPaid && (fees.totalPaid + fees.totalDue) > 0
    ? Math.round((fees.totalPaid / (fees.totalPaid + fees.totalDue)) * 100)
    : 0;

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>Fee Details</Typography>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, textAlign: 'center', p: 2, background: 'linear-gradient(135deg,#E8F5E9,#F1F8E9)' }}>
            <Typography variant="h4" fontWeight={800} color="success.main">₹{fees?.totalPaid?.toLocaleString() || 0}</Typography>
            <Typography variant="caption" color="text.secondary">Total Paid</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, textAlign: 'center', p: 2, background: 'linear-gradient(135deg,#FFEBEE,#FFF3E0)' }}>
            <Typography variant="h4" fontWeight={800} color="error.main">₹{fees?.totalDue?.toLocaleString() || 0}</Typography>
            <Typography variant="caption" color="text.secondary">Outstanding Due</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary">Payment Progress</Typography>
              <Typography variant="caption" fontWeight={700}>{paidPct}%</Typography>
            </Box>
            <LinearProgress variant="determinate" value={paidPct}
              sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.200', '& .MuiLinearProgress-bar': { bgcolor: paidPct >= 100 ? 'success.main' : 'primary.main' } }} />
          </Card>
        </Grid>
      </Grid>

      {feeRecords.length === 0
        ? <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
            <CardContent sx={{ p: 4, textAlign: 'center' }}><Typography color="text.secondary">No fee records found.</Typography></CardContent>
          </Card>
        : feeRecords.map(fee => (
            <Card key={fee._id} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, mb: 2.5 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box>
                    <Typography variant="h6" fontWeight={700}>{fee.feeType}</Typography>
                    <Typography variant="caption" color="text.secondary">Academic Year: {fee.academicYear}</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Chip label={fee.status} size="small" color={fee.status === 'paid' ? 'success' : fee.status === 'overdue' ? 'error' : fee.status === 'partial' ? 'warning' : 'default'} />
                    <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5 }}>₹{fee.totalAmount?.toLocaleString()}</Typography>
                  </Box>
                </Box>

                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Installment</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell align="center">Due Date</TableCell>
                        <TableCell align="center">Paid Date</TableCell>
                        <TableCell align="center">Status</TableCell>
                        <TableCell>Receipt</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {fee.installments?.map(inst => (
                        <TableRow key={inst.installmentNo}>
                          <TableCell>Installment {inst.installmentNo}</TableCell>
                          <TableCell align="right">₹{inst.amount?.toLocaleString()}</TableCell>
                          <TableCell align="center">{inst.dueDate ? format(new Date(inst.dueDate), 'dd MMM yyyy') : '—'}</TableCell>
                          <TableCell align="center">{inst.paidDate ? format(new Date(inst.paidDate), 'dd MMM yyyy') : '—'}</TableCell>
                          <TableCell align="center">
                            <Chip label={inst.isPaid ? 'Paid' : 'Pending'} size="small" color={inst.isPaid ? 'success' : 'default'} />
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" color="text.secondary">{inst.receiptNo || '—'}</Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          ))
      }
    </Box>
  );
}
