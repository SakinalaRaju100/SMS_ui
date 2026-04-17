import React from 'react';
import { Box, Grid, Card, CardContent, Typography, Avatar, Chip, Divider, LinearProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { studentAPI } from '@/api/client';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';

export default function StudentProfile() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['student-full', user?._id],
    queryFn: () => studentAPI.getFullData(user?._id),
    enabled: !!user?._id,
  });
  const d = data?.data?.data;
  const profile = d?.profile;
  const att = d?.attendance;
  const results = d?.results || [];

  if (isLoading) return <Box sx={{ p: 3 }}><Typography>Loading your profile...</Typography></Box>;

  return (
    <Box>
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
            <Avatar src={user?.photo} sx={{ width: 80, height: 80, fontSize: 28, fontWeight: 700, bgcolor: 'primary.main', border: '4px solid white', boxShadow: '0 4px 14px rgba(0,0,0,0.15)' }}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" fontWeight={800}>{user?.firstName} {user?.lastName}</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                <Chip label={`ID: ${profile?.studentId || '—'}`} size="small" variant="outlined" />
                <Chip label={`Roll No: ${profile?.rollNumber || '—'}`} size="small" variant="outlined" />
                <Chip label={profile?.classroom?.name || '—'} size="small" color="primary" />
                <Chip label={profile?.academicYear || '—'} size="small" />
              </Box>
            </Box>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.default', borderRadius: 3, minWidth: 110 }}>
              <Typography variant="h3" fontWeight={800} color={att?.percentage >= 75 ? 'success.main' : 'error.main'}>
                {att?.percentage || 0}%
              </Typography>
              <Typography variant="caption" color="text.secondary">Attendance</Typography>
              <LinearProgress variant="determinate" value={att?.percentage || 0}
                sx={{ mt: 0.5, height: 5, borderRadius: 3, bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': { bgcolor: att?.percentage >= 75 ? 'success.main' : 'error.main' } }} />
              <Typography variant="caption" color="text.secondary">{att?.presentDays || 0}/{att?.totalDays || 0} days</Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Personal Information</Typography>
              {[
                ['Email', user?.email],
                ['Phone', user?.phone || '—'],
                ['Gender', profile?.gender || '—'],
                ['Date of Birth', profile?.dateOfBirth ? format(new Date(profile.dateOfBirth), 'dd MMM yyyy') : '—'],
                ['Blood Group', profile?.bloodGroup || '—'],
                ['Previous School', profile?.previousSchool || '—'],
                ['Academic Year', profile?.academicYear || '—'],
              ].map(([label, value], i) => (
                <Box key={i}>
                  {i > 0 && <Divider sx={{ my: 0.8 }} />}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                    <Typography variant="body2" fontWeight={600}>{value}</Typography>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, mb: 2.5 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Recent Results</Typography>
              {results.length === 0
                ? <Typography color="text.secondary">No results yet</Typography>
                : results.slice(0, 4).map(r => (
                    <Box key={r._id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{r.exam?.title}</Typography>
                        <Typography variant="caption" color="text.secondary">{r.exam?.term} · {r.exam?.type}</Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Chip label={r.overallGrade} size="small" color={r.isPassed ? 'success' : 'error'} sx={{ fontWeight: 800 }} />
                        <Typography variant="caption" display="block" color="text.secondary">{r.percentage}% · Rank #{r.rank}</Typography>
                      </Box>
                    </Box>
                  ))
              }
            </CardContent>
          </Card>

          {profile?.guardians?.length > 0 && (
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Guardians</Typography>
                {profile.guardians.map((g, i) => (
                  <Box key={i} sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 2, mb: 1 }}>
                    <Typography variant="subtitle2" fontWeight={700}>{g.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{g.relationship} · {g.phone}</Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
