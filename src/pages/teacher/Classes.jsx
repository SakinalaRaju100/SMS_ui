import React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { classroomAPI } from '@/api/client';
import ClassroomCard from '@/components/common/ClassroomCard';

export default function TeacherClasses() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey:['t-classes'], queryFn:()=>classroomAPI.getAll() });
  const classes = data?.data?.data || [];
  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>My Classes</Typography>
      {isLoading ? <Typography>Loading...</Typography> : (
        <Grid container spacing={2.5}>
          {classes.map(c => (
            <Grid item xs={12} sm={6} lg={4} key={c._id}>
              <ClassroomCard classroom={c} onClick={()=>navigate(`/teacher/classes/${c._id}`)} />
            </Grid>
          ))}
          {classes.length===0 && <Grid item xs={12}><Typography color="text.secondary" align="center" sx={{py:4}}>No classes assigned yet.</Typography></Grid>}
        </Grid>
      )}
    </Box>
  );
}
