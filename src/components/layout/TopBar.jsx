import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Box, IconButton, Badge, Avatar, Chip,
  Menu, MenuItem, Divider, useTheme, Tooltip,
} from '@mui/material';
import {
  Notifications, Brightness4, Brightness7, KeyboardArrowDown,
  Person, Lock, Logout, Menu as MenuIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const ROLE_COLORS = {
  superadmin: '#6A1B9A', principal: '#1565C0',
  teacher: '#2E7D32', student: '#E65100', parent: '#00695C',
};

export default function TopBar({ drawerWidth, pageTitle, onToggleSidebar, isMobile }) {
  const { user, logout, updatePreferences } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);

  const toggleMode = () => {
    const newMode = theme.palette.mode === 'light' ? 'dark' : 'light';
    updatePreferences({ theme: newMode });
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        left: drawerWidth, width: `calc(100% - ${drawerWidth}px)`,
        transition: theme.transitions.create(['left', 'width'], { duration: 250, easing: theme.transitions.easing.sharp }),
        bgcolor: theme.palette.background.paper,
        borderBottom: `1px solid ${theme.palette.divider}`,
        color: theme.palette.text.primary,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', minHeight: '64px !important', px: { xs: 2, sm: 3 } }}>
        {/* Page Title */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {isMobile && (
            <IconButton onClick={onToggleSidebar} edge="start" sx={{ mr: 1.5 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Box>
            <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1 }}>
              {pageTitle || 'Dashboard'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </Typography>
          </Box>
        </Box>

        {/* Right Side */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title={`Switch to ${theme.palette.mode === 'light' ? 'dark' : 'light'} mode`}>
            <IconButton onClick={toggleMode} size="small">
              {theme.palette.mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
            </IconButton>
          </Tooltip>

          {/* <IconButton size="small">
            <Badge badgeContent={3} color="error">
              <Notifications />
            </Badge>
          </IconButton> */}

          <Box
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer',
              px: 1.5, py: 0.8, borderRadius: 2,
              border: `1px solid ${theme.palette.divider}`,
              '&:hover': { bgcolor: theme.palette.action.hover },
              transition: 'all 0.15s ease',
            }}
          >
            <Avatar src={user?.photo} sx={{ width: 30, height: 30, fontSize: 12, fontWeight: 700, bgcolor: ROLE_COLORS[user?.role] }}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1 }}>
                {user?.firstName} {user?.lastName}
              </Typography>
              <Chip
                label={user?.role?.toUpperCase()}
                size="small"
                sx={{ height: 14, fontSize: 9, fontWeight: 700, bgcolor: `${ROLE_COLORS[user?.role]}15`, color: ROLE_COLORS[user?.role], '& .MuiChip-label': { px: 0.8 } }}
              />
            </Box>
            <KeyboardArrowDown sx={{ fontSize: 16, color: 'text.secondary' }} />
          </Box>
        </Box>
      </Toolbar>

      {/* User Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
        PaperProps={{ sx: { mt: 1, minWidth: 180, borderRadius: 2 } }}>
        <MenuItem onClick={() => { setAnchorEl(null); navigate('/change-password'); }}>
          <Lock sx={{ mr: 1.5, fontSize: 18 }} /> Change Password
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => { setAnchorEl(null); logout(); }} sx={{ color: 'error.main' }}>
          <Logout sx={{ mr: 1.5, fontSize: 18 }} /> Logout
        </MenuItem>
      </Menu>
    </AppBar>
  );
}
