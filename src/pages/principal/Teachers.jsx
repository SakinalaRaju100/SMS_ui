import React, { useState } from 'react';
import { Box, Button, Typography, Card, CardContent, Avatar, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, Alert, CircularProgress, Select, MenuItem, FormControl, InputLabel, IconButton, Tooltip, Switch, FormControlLabel, Tabs, Tab, Table, TableHead, TableRow, TableCell, TableBody, TableContainer } from '@mui/material';
import { PersonAdd, Close, Edit, CheckCircle } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { principalAPI, salaryAPI } from '@/api/client';
import DataTable from '@/components/common/DataTable';
import { format } from 'date-fns';

const EMPTY_FORM = { email:'', firstName:'', lastName:'', phone:'', designation:'Teacher', employmentType:'full-time', department:'', gender:'male', subjectsExpertise:'', joiningDate:'' };

function TeacherSalariesTab({ teacherId }) {
  const { data, isLoading } = useQuery({ queryKey:['salaries', teacherId], queryFn:()=>salaryAPI.getAll({ teacherId }) });
  const salaries = data?.data?.data || [];
  if (isLoading) return <Box sx={{ py: 4, textAlign: 'center' }}><CircularProgress /></Box>;
  if (salaries.length === 0) return <Typography color="text.secondary" sx={{ py: 3 }}>No salary records found for this teacher.</Typography>;
  return (
    <TableContainer>
      <Table size="small">
        <TableHead><TableRow><TableCell>Month/Year</TableCell><TableCell>Base + Allowances</TableCell><TableCell>Deductions</TableCell><TableCell>Net Salary</TableCell><TableCell>Status</TableCell></TableRow></TableHead>
        <TableBody>
          {salaries.map(s => (
            <TableRow key={s._id}>
              <TableCell fontWeight={600}>{s.month} {s.year}</TableCell>
              <TableCell>₹{(s.baseSalary + (s.allowances || 0)).toLocaleString()}</TableCell>
              <TableCell>₹{(s.deductions || 0).toLocaleString()}</TableCell>
              <TableCell fontWeight={700} color="primary.main">₹{s.netSalary.toLocaleString()}</TableCell>
              <TableCell><Chip label={s.status} color={s.status==='paid'?'success':'warning'} size="small" sx={{ textTransform: 'capitalize' }} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default function PrincipalTeachers() {
  const qc = useQueryClient();
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [profileTab, setProfileTab] = useState(0);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false); const [error, setError] = useState('');
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const [selectedForAttendance, setSelectedForAttendance] = useState(null);
  const [attendanceStatus, setAttendanceStatus] = useState('present');
  const [form, setForm] = useState(EMPTY_FORM);
  const { data, isLoading } = useQuery({ queryKey:['p-teachers'], queryFn:()=>principalAPI.getTeachers() });
  const teachers = data?.data?.data || [];

  const mutation = useMutation({
    mutationFn: d => {
      const payload = { ...d, subjectsExpertise: typeof d.subjectsExpertise === 'string' ? d.subjectsExpertise.split(',').map(s=>s.trim()).filter(Boolean) : d.subjectsExpertise };
      return editId ? principalAPI.updateTeacher(editId, payload) : principalAPI.createTeacher(payload);
    },
    onSuccess: () => { qc.invalidateQueries(['p-teachers']); setOpen(false); setForm(EMPTY_FORM); setEditId(null); setError(''); },
    onError: err => setError(err.response?.data?.message||'Failed'),
  });

  const attendanceMutation = useMutation({
    mutationFn: d => principalAPI.markTeacherAttendance(d.id, { status: d.status, date: new Date().toISOString() }),
    onSuccess: () => { qc.invalidateQueries(['p-teachers']); setAttendanceOpen(false); setSelectedForAttendance(null); setError(''); },
    onError: err => setError(err.response?.data?.message||'Failed to mark attendance'),
  });

  const toggleMutation = useMutation({
    mutationFn: (t) => principalAPI.updateTeacher(t._id, { isActive: t.isActive === false ? true : false }),
    onSuccess: () => { qc.invalidateQueries(['p-teachers']); setSelectedTeacher(null); },
  });

  const handleOpenEdit = (t) => {
    const u = t.userId || {};
    setEditId(t._id);
    setForm({
      firstName: u.firstName || '', lastName: u.lastName || '',
      email: u.email || '', phone: u.phone || '', gender: t.gender || 'male',
      designation: t.designation || '', department: t.department || '',
      employmentType: t.employmentType || 'full-time',
      joiningDate: t.joiningDate ? new Date(t.joiningDate).toISOString().split('T')[0] : '',
      subjectsExpertise: t.subjectsExpertise ? t.subjectsExpertise.join(', ') : ''
    });
    setSelectedTeacher(null);
    setOpen(true);
  };

  const cols = [
    { key:'teacherId', label:'ID', minWidth:100 },
    { key:'userId.firstName', label:'Name', minWidth:180, render: r => <Box sx={{display:'flex',alignItems:'center',gap:1.5}}><Avatar src={r.userId?.photo} sx={{width:32,height:32,fontSize:13,bgcolor:'success.main'}}>{r.userId?.firstName?.[0]}</Avatar><Box><Typography variant="body2" fontWeight={600}>{r.userId?.firstName} {r.userId?.lastName}</Typography><Typography variant="caption" color="text.secondary">{r.userId?.email}</Typography></Box></Box> },
    { key:'designation', label:'Designation' },
    { key:'employmentType', label:'Type', render: r => <Chip label={r.employmentType} size="small" variant="outlined" /> },
    { key:'subjectsExpertise', label:'Subjects', render: r => <Box sx={{display:'flex',gap:0.5,flexWrap:'wrap'}}>{(r.subjectsExpertise||[]).slice(0,2).map(s=><Chip key={s} label={s} size="small"/>)}{r.subjectsExpertise?.length>2&&<Chip label={`+${r.subjectsExpertise.length-2}`} size="small"/>}</Box> },
    { key:'assignedClasses', label:'Classes', render: r => <Chip label={`${r.assignedClasses?.length||0} classes`} size="small" color="primary" /> },
    { key:'actions', label:'Actions', sortable:false, render: r => (
      <Box sx={{display:'flex',gap:0.5}}>
        <Tooltip title="Mark Attendance">
          <IconButton size="small" color="primary" onClick={e=>{e.stopPropagation(); setSelectedForAttendance(r); setAttendanceStatus('present'); setAttendanceOpen(true);}}>
            <CheckCircle fontSize="small"/>
          </IconButton>
        </Tooltip>
      </Box>
    )},
  ];

  return (
    <Box>
      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:3 }}>
        <Typography variant="h5" fontWeight={700}>Teachers ({teachers.length})</Typography>
        <Button variant="contained" startIcon={<PersonAdd/>} onClick={()=>{setEditId(null); setForm(EMPTY_FORM); setOpen(true);}}>Add Teacher</Button>
      </Box>
      <Card elevation={0} sx={{ border:'1px solid', borderColor:'divider', borderRadius:3 }}>
        <CardContent sx={{ p:3 }}>
          <DataTable columns={cols} rows={teachers} loading={isLoading} searchKeys={['userId.firstName','userId.lastName','teacherId','designation']} searchPlaceholder="Search teachers..." onRowClick={(row) => { setSelectedTeacher(row); setProfileTab(0); }} />
        </CardContent>
      </Card>

      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{editId ? 'Edit Teacher Details' : 'Add New Teacher'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{mb:2}}>{error}</Alert>}
          <Grid container spacing={2} sx={{mt:0.5}}>
            {[['firstName','First Name',6],['lastName','Last Name',6],['email','Email',12],['phone','Phone',6],['designation','Designation',6],['department','Department',6]].map(([k,l,xs]) => (
              <Grid item xs={12} sm={xs} key={k}><TextField fullWidth size="small" label={l} value={form[k]||''} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} disabled={Boolean(editId) && k==='email'} /></Grid>
            ))}
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small"><InputLabel>Gender</InputLabel>
                <Select value={form.gender||'male'} onChange={e=>setForm(p=>({...p,gender:e.target.value}))} label="Gender">
                  {['male','female','other'].map(t=><MenuItem key={t} value={t} sx={{textTransform:'capitalize'}}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small"><InputLabel>Employment Type</InputLabel>
                <Select value={form.employmentType} onChange={e=>setForm(p=>({...p,employmentType:e.target.value}))} label="Employment Type">
                  {['full-time','part-time','contract'].map(t=><MenuItem key={t} value={t} sx={{textTransform:'capitalize'}}>{t.replace('-',' ')}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth size="small" type="date" label="Joining Date" InputLabelProps={{shrink:true}} value={form.joiningDate||''} onChange={e=>setForm(p=>({...p,joiningDate:e.target.value}))} /></Grid>
            <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="Subjects (comma separated)" placeholder="Math, Science" value={form.subjectsExpertise||''} onChange={e=>setForm(p=>({...p,subjectsExpertise:e.target.value}))} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{p:2.5}}>
          <Button onClick={()=>setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={()=>mutation.mutate(form)} disabled={mutation.isPending}>
            {mutation.isPending ? <CircularProgress size={20} color="inherit"/> : (editId ? 'Update Teacher' : 'Add Teacher')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Teacher Profile Details Popup */}
      <Dialog open={Boolean(selectedTeacher)} onClose={() => setSelectedTeacher(null)} maxWidth="md" fullWidth>
        {selectedTeacher && (() => {
          const u = selectedTeacher.userId || {};
          return (
            <>
              <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" fontWeight={700}>Teacher Profile</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <FormControlLabel
                    control={<Switch size="small" color="success" checked={selectedTeacher.isActive !== false} onChange={() => {
                      if(window.confirm('Change teacher active status?')) toggleMutation.mutate(selectedTeacher);
                    }} />}
                    label={<Typography variant="caption" fontWeight={700} sx={{ mr: 1 }}>{selectedTeacher.isActive !== false ? 'Active' : 'Inactive'}</Typography>}
                    sx={{ m: 0 }}
                  />
                  <IconButton onClick={() => handleOpenEdit(selectedTeacher)} size="small" color="primary" sx={{ mr: 1, bgcolor: 'primary.50' }}><Edit fontSize="small" /></IconButton>
                  <IconButton onClick={() => setSelectedTeacher(null)} size="small"><Close /></IconButton>
                </Box>
              </DialogTitle>
              <DialogContent dividers>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={4} sx={{ textAlign: 'center' }}>
                    <Avatar src={u.photo} sx={{ width: 100, height: 100, mx: 'auto', mb: 2, fontSize: 40, bgcolor: 'success.main' }}>
                      {u.firstName?.[0]}
                    </Avatar>
                    <Typography variant="h6" fontWeight={700}>{u.firstName} {u.lastName}</Typography>
                    <Typography color="text.secondary" gutterBottom>{u.email}</Typography>
                    <Chip label={selectedTeacher.designation || 'Teacher'} color="primary" size="small" sx={{ mt: 1 }} />
                  </Grid>
                  <Grid item xs={12} sm={8}>
                    <Tabs value={profileTab} onChange={(e, v) => setProfileTab(v)} sx={{ mb: 2, minHeight: 36, '& .MuiTab-root': { minHeight: 36, fontSize: '0.85rem' } }}>
                      <Tab label="Profile Info" />
                      <Tab label="Salary Records" />
                    </Tabs>
                    
                    {profileTab === 0 && (
                      <>
                        <Typography variant="subtitle2" fontWeight={700} color="primary" gutterBottom>Personal Information</Typography>
                        <Grid container spacing={2} sx={{ mb: 3 }}>
                          <Grid item xs={6}><Typography variant="caption" color="text.secondary">Phone</Typography><Typography variant="body2" fontWeight={600}>{u.phone || 'N/A'}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="caption" color="text.secondary">Gender</Typography><Typography variant="body2" fontWeight={600} textTransform="capitalize">{selectedTeacher.gender || 'N/A'}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="caption" color="text.secondary">Teacher ID</Typography><Typography variant="body2" fontWeight={600}>{selectedTeacher.teacherId || 'N/A'}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="caption" color="text.secondary">Joining Date</Typography><Typography variant="body2" fontWeight={600}>{selectedTeacher.joiningDate ? new Date(selectedTeacher.joiningDate).toLocaleDateString() : 'N/A'}</Typography></Grid>
                        </Grid>

                        <Typography variant="subtitle2" fontWeight={700} color="primary" gutterBottom>Academic Details</Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={6}><Typography variant="caption" color="text.secondary">Employment Type</Typography><Typography variant="body2" fontWeight={600} textTransform="capitalize">{selectedTeacher.employmentType || 'N/A'}</Typography></Grid>
                          <Grid item xs={6}><Typography variant="caption" color="text.secondary">Assigned Classes</Typography><Typography variant="body2" fontWeight={600}>{selectedTeacher.assignedClasses?.length || 0}</Typography></Grid>
                          <Grid item xs={12}>
                            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>Subjects Expertise</Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              {selectedTeacher.subjectsExpertise?.map(s => <Chip key={s} label={s} size="small" />)}
                              {(!selectedTeacher.subjectsExpertise || selectedTeacher.subjectsExpertise.length === 0) && <Typography variant="body2" color="text.secondary">None specified</Typography>}
                            </Box>
                          </Grid>
                          {selectedTeacher.qualifications?.length > 0 && (
                            <Grid item xs={12}>
                              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>Qualifications</Typography>
                              {selectedTeacher.qualifications.map((q, i) => (
                                <Typography key={i} variant="body2" fontWeight={600}>• {q.degree} from {q.institution} ({q.year})</Typography>
                              ))}
                            </Grid>
                          )}
                        </Grid>
                      </>
                    )}
                    {profileTab === 1 && <TeacherSalariesTab teacherId={u._id} />}
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 2 }}>
                <Button onClick={() => setSelectedTeacher(null)}>Close</Button>
              </DialogActions>
            </>
          );
        })()}
      </Dialog>

      {/* Mark Attendance Dialog */}
      <Dialog open={attendanceOpen} onClose={()=>setAttendanceOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700}>Mark Today's Attendance</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{mb:2}}>{error}</Alert>}
          <Typography variant="body2" sx={{ mb:2, mt:1 }}>
            Teacher: <strong>{selectedForAttendance?.userId?.firstName} {selectedForAttendance?.userId?.lastName}</strong>
          </Typography>
          <FormControl fullWidth size="small">
            <InputLabel>Status</InputLabel>
            <Select value={attendanceStatus} onChange={e=>setAttendanceStatus(e.target.value)} label="Status">
              <MenuItem value="present">Present</MenuItem>
              <MenuItem value="absent">Absent</MenuItem>
              <MenuItem value="half-day">Half Day</MenuItem>
              <MenuItem value="leave">On Leave</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{p:2.5}}>
          <Button onClick={()=>setAttendanceOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={()=>attendanceMutation.mutate({ id: selectedForAttendance._id, status: attendanceStatus })} disabled={attendanceMutation.isPending}>
            {attendanceMutation.isPending ? <CircularProgress size={20} color="inherit"/> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
