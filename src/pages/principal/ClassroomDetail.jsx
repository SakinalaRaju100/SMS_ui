import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Chip, Avatar, IconButton, Breadcrumbs, Link, Grid, Card, CardContent } from '@mui/material';
import { ArrowBack, People, Subject, Room, Schedule, DateRange } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { classroomAPI } from '@/api/client';
import AttendanceMarker from '@/components/common/AttendanceMarker';
import StudentPopup from '@/components/common/StudentPopup';

export default function PrincipalClassroomDetail() {
  const { id } = useParams(); const navigate = useNavigate();
  const [popupStudent, setPopupStudent] = useState(null);
  const { data, isLoading } = useQuery({ queryKey:['classroom',id], queryFn:()=>classroomAPI.getById(id) });
  const classroom = data?.data?.data;
  const students = classroom?.students || [];

  if (isLoading) return <Typography>Loading...</Typography>;
  if (!classroom) return <Typography>Classroom not found</Typography>;

  return (
    <Box>
      <Box sx={{ display:'flex', alignItems:'center', gap:1, mb:3 }}>
        <IconButton onClick={()=>navigate('/principal/classrooms')}><ArrowBack/></IconButton>
        <Box>
          <Typography variant="h5" fontWeight={700}>{classroom.name}</Typography>
          <Box sx={{ display:'flex', gap:1, mt:0.5, flexWrap:'wrap' }}>
            {classroom.roomNumber && <Chip icon={<Room sx={{fontSize:14}}/>} label={`Room ${classroom.roomNumber}`} size="small" />}
            <Chip icon={<People sx={{fontSize:14}}/>} label={`${students.length} Students`} size="small" color="primary" />
            <Chip icon={<Subject sx={{fontSize:14}}/>} label={`${classroom.subjects?.length||0} Subjects`} size="small" />
            {classroom.classTeacher && <Chip avatar={<Avatar sx={{width:18,height:18,fontSize:10}}>{classroom.classTeacher.firstName?.[0]}</Avatar>} label={`${classroom.classTeacher.firstName} ${classroom.classTeacher.lastName}`} size="small" color="success" />}
            {(classroom.startTime || classroom.endTime) && <Chip icon={<Schedule sx={{fontSize:14}}/>} label={`${classroom.startTime || '—'} to ${classroom.endTime || '—'}`} size="small" color="info" />}
            {(classroom.academicStartDate || classroom.academicEndDate) && <Chip icon={<DateRange sx={{fontSize:14}}/>} label={`${classroom.academicStartDate ? new Date(classroom.academicStartDate).toLocaleDateString() : '—'} - ${classroom.academicEndDate ? new Date(classroom.academicEndDate).toLocaleDateString() : '—'}`} size="small" color="secondary"/>}
          </Box>
        </Box>
      </Box>

      <Card elevation={0} sx={{ border:'1px solid', borderColor:'divider', borderRadius:2 }}>
        <CardContent sx={{ p:2 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>Attendance</Typography>
          <AttendanceMarker classroomId={id} students={students} />
        </CardContent>
      </Card>

      <StudentPopup studentId={popupStudent} open={Boolean(popupStudent)} onClose={()=>setPopupStudent(null)} />
    </Box>
  );
}
