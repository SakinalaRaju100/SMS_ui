import React from 'react';
import { Box, Card, CardContent, Typography, Chip, Divider, List, ListItem, ListItemAvatar, Avatar, ListItemText, Badge } from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messageAPI, announcementAPI } from '@/api/client';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';

export default function StudentMessages() {
  const { user } = useAuth(); const qc = useQueryClient();
  const { data: msgData } = useQuery({ queryKey: ['messages'], queryFn: () => messageAPI.getAll() });
  const { data: annData } = useQuery({ queryKey: ['announcements'], queryFn: () => announcementAPI.getAll() });
  const messages = msgData?.data?.data || [];
  const announcements = annData?.data?.data || [];

  const readMutation = useMutation({ mutationFn: id => messageAPI.markRead(id), onSuccess: () => qc.invalidateQueries(['messages']) });
  const readAnnMutation = useMutation({ mutationFn: id => announcementAPI.markRead(id), onSuccess: () => qc.invalidateQueries(['announcements']) });

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>Messages & Announcements</Typography>

      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>Announcements</Typography>
          {announcements.length === 0
            ? <Typography color="text.secondary">No announcements</Typography>
            : announcements.map((a, i) => (
                <Box key={a._id} onClick={() => readAnnMutation.mutate(a._id)} sx={{ cursor: 'pointer' }}>
                  {i > 0 && <Divider sx={{ my: 1.5 }} />}
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                    <Chip label={a.priority} size="small" color={a.priority === 'urgent' ? 'error' : a.priority === 'important' ? 'warning' : 'default'} sx={{ flexShrink: 0 }} />
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight={700}>{a.title}</Typography>
                        <Typography variant="caption" color="text.secondary">{a.createdAt ? format(new Date(a.createdAt), 'dd MMM') : ''}</Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>{a.content}</Typography>
                      <Typography variant="caption" color="text.secondary">— {a.createdBy?.firstName} {a.createdBy?.lastName} ({a.createdBy?.role})</Typography>
                    </Box>
                  </Box>
                </Box>
              ))
          }
        </CardContent>
      </Card>

      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 3, pb: 0 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>Direct Messages</Typography>
          </Box>
          {messages.length === 0
            ? <Box sx={{ p: 3 }}><Typography color="text.secondary">No messages</Typography></Box>
            : <List disablePadding>
                {messages.map((msg, i) => {
                  const isFromMe = msg.from?._id === user?._id || msg.from === user?._id;
                  const other = isFromMe ? msg.to : msg.from;
                  const unread = !msg.isRead && !isFromMe;
                  return (
                    <React.Fragment key={msg._id}>
                      {i > 0 && <Divider />}
                      <ListItem onClick={() => unread && readMutation.mutate(msg._id)}
                        sx={{ bgcolor: unread ? 'primary.main' + '08' : 'transparent', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
                        <ListItemAvatar>
                          <Badge color="error" variant="dot" invisible={!unread}>
                            <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40, fontSize: 14, fontWeight: 700 }}>
                              {other?.firstName?.[0]}{other?.lastName?.[0]}
                            </Avatar>
                          </Badge>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body2" fontWeight={unread ? 700 : 500}>{other?.firstName} {other?.lastName}</Typography>
                              <Typography variant="caption" color="text.secondary">{msg.createdAt ? format(new Date(msg.createdAt), 'dd MMM') : ''}</Typography>
                            </Box>
                          }
                          secondary={<Typography variant="caption" color="text.secondary">{msg.content?.slice(0, 80)}...</Typography>}
                        />
                      </ListItem>
                    </React.Fragment>
                  );
                })}
              </List>
          }
        </CardContent>
      </Card>
    </Box>
  );
}
