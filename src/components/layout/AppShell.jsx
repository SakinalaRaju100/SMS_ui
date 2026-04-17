import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box, useTheme, useMediaQuery } from '@mui/material';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { useAuth } from '@/contexts/AuthContext';

const PAGE_TITLES = {
  '/superadmin': 'Schools Management',
  '/principal': 'Dashboard',
  '/principal/classrooms': 'Classrooms',
  '/principal/students': 'Students',
  '/principal/teachers': 'Teachers',
  '/principal/exams': 'Examinations',
  '/principal/fees': 'Fee Management',
  '/principal/salaries': 'Teacher Salaries',
  '/principal/calendar': 'School Calendar',
  '/principal/leaves': 'Leave Management',
  '/principal/announcements': 'Announcements',
  '/principal/reports': 'Reports & Analytics',
  '/principal/settings': 'Settings',
  '/teacher': 'Dashboard',
  '/teacher/classes': 'My Classes',
  '/teacher/exams': 'Exams',
  '/teacher/calendar': 'Calendar',
  '/teacher/leaves': 'Leave Management',
  '/teacher/messages': 'Messages',
  '/student/profile': 'My Profile',
  '/student/calendar': 'My Calendar',
  '/student/exams': 'Exams & Results',
  '/student/fees': 'Fee Details',
  '/student/messages': 'Messages',
  '/parent': 'My Children',
  '/parent/messages': 'Messages',
};

const MINI_WIDTH = 72;
const FULL_WIDTH = 260;

export default function AppShell() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  const drawerWidth = isMobile ? 0 : (sidebarOpen ? FULL_WIDTH : MINI_WIDTH);

  // Find matching page title
  const pageTitle = Object.entries(PAGE_TITLES).find(([path]) => {
    if (path.endsWith(':id') || location.pathname.includes('/classrooms/')) return location.pathname.startsWith(path.replace('/:id', ''));
    return location.pathname === path;
  })?.[1] || 'EduFlow';

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(o => !o)} isMobile={isMobile} />
      <Box sx={{
        flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
        ml: 0, transition: 'margin 0.25s ease',
      }}>
        <TopBar drawerWidth={drawerWidth} pageTitle={pageTitle} onToggleSidebar={() => setSidebarOpen(o => !o)} isMobile={isMobile} />
        <Box
          component="main"
          sx={{
            flex: 1, overflowY: 'auto', overflowX: 'hidden',
            mt: '64px',
            p: { xs: 2, sm: 3 },
            bgcolor: 'background.default',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
