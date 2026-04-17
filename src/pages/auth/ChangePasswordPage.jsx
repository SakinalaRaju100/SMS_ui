import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Card, CardContent, TextField, Button, Typography, Alert, CircularProgress, InputAdornment, IconButton } from '@mui/material';
import { School, Visibility, VisibilityOff } from '@mui/icons-material';
import { authAPI } from '@/api/client';
import { useAuth } from '@/contexts/AuthContext';
const ROLE_HOME = { superadmin:'/superadmin', principal:'/principal', teacher:'/teacher', student:'/student/profile', parent:'/parent' };
export default function ChangePasswordPage() {
  const { user } = useAuth(); const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword:'', newPassword:'', confirmPassword:'' });
  const [show, setShow] = useState({}); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (form.newPassword.length < 8) { setError('Min 8 characters'); return; }
    setLoading(true); setError('');
    try { await authAPI.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword }); navigate(ROLE_HOME[user?.role] || '/login'); }
    catch (err) { setError(err.response?.data?.message || 'Failed'); } finally { setLoading(false); }
  };
  const Field = ({ name, label }) => (
    <TextField fullWidth label={label} type={show[name]?'text':'password'} required value={form[name]} onChange={e=>setForm(p=>({...p,[name]:e.target.value}))} sx={{ mb:2 }}
      InputProps={{ endAdornment: <InputAdornment position="end"><IconButton size="small" onClick={()=>setShow(p=>({...p,[name]:!p[name]}))}>{show[name]?<VisibilityOff/>:<Visibility/>}</IconButton></InputAdornment> }} />
  );
  return (
    <Box sx={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', bgcolor:'background.default', p:2 }}>
      <Card sx={{ width:'100%', maxWidth:420 }}>
        <CardContent sx={{ p:4 }}>
          <Box sx={{ textAlign:'center', mb:3 }}><School color="primary" sx={{ fontSize:40, mb:1 }} />
            <Typography variant="h5" fontWeight={700}>{user?.isFirstLogin ? 'Set Your Password' : 'Change Password'}</Typography>
            {user?.isFirstLogin && <Typography color="text.secondary" variant="body2" sx={{ mt:1 }}>Please set a new password to continue</Typography>}
          </Box>
          <form onSubmit={handleSubmit}>
            {error && <Alert severity="error" sx={{ mb:2 }}>{error}</Alert>}
            {!user?.isFirstLogin && <Field name="currentPassword" label="Current Password" />}
            <Field name="newPassword" label="New Password" />
            <Field name="confirmPassword" label="Confirm New Password" />
            <Button type="submit" fullWidth variant="contained" size="large" disabled={loading}>
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Update Password'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
