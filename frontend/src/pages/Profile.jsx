import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Avatar,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Alert,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { getUser, updateUser, deleteUser, getArticles } from '../services/api';

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    username: '',
    email: '',
    bio: '',
    avatar: ''
  });
  const [updateSuccess, setUpdateSuccess] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      // Get current user ID from localStorage if no ID provided
      const currentUserId = localStorage.getItem('userId');
      const targetId = id || currentUserId;
      
      if (!targetId) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const response = await getUser(targetId);
        if (response.data?.data) {
          const userData = response.data.data;
          setUser(userData);
          setEditFormData({
            username: userData.username || '',
            email: userData.email || '',
            bio: userData.bio || '',
            avatar: userData.avatar || ''
          });

          // Fetch user's articles
          const articlesResponse = await getArticles();
          if (articlesResponse.data?.data) {
            const userArticles = articlesResponse.data.data.filter(
              article => article.author?._id === targetId
            );
            setArticles(userArticles);
          }
        } else {
          throw new Error('Invalid user data format');
        }
      } catch (err) {
        console.error('Error fetching user:', err);
        setError(err.response?.data?.message || err.message || 'Failed to fetch user profile');
        if (err.response?.status === 401) {
          navigate('/login', { replace: true });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id, navigate]);

  const handleEditClick = () => {
    setEditDialogOpen(true);
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
    setUpdateSuccess(false);
  };

  const handleDeleteClose = () => {
    setDeleteDialogOpen(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdateProfile = async () => {
    try {
      const currentUserId = localStorage.getItem('userId');
      const response = await updateUser(currentUserId, editFormData);
      if (response.data?.data) {
        setUser(response.data.data);
        setUpdateSuccess(true);
        setTimeout(() => {
          handleEditClose();
          setUpdateSuccess(false);
        }, 1500);
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
      if (err.response?.status === 401) {
        navigate('/login', { replace: true });
      }
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const currentUserId = localStorage.getItem('userId');
      await deleteUser(currentUserId);
      localStorage.removeItem('userId');
      localStorage.removeItem('token');
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Error deleting account:', err);
      setError(err.response?.data?.message || 'Failed to delete account');
      if (err.response?.status === 401) {
        navigate('/login', { replace: true });
      }
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !user) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper elevation={0} sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="error" variant="h6" gutterBottom>
            {error || 'User not found'}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/')}
            sx={{ mt: 2 }}
          >
            Return to Home
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={0} sx={{ p: 4 }}>
        {/* User Info Section */}
        <Box sx={{ textAlign: 'center', mb: 4, position: 'relative' }}>
          <Box sx={{ position: 'absolute', right: 0, top: 0 }}>
            {user._id === localStorage.getItem('userId') && (
              <>
                <IconButton onClick={handleEditClick} color="primary" sx={{ mr: 1 }}>
                  <EditIcon />
                </IconButton>
                <IconButton onClick={handleDeleteClick} color="error">
                  <DeleteIcon />
                </IconButton>
              </>
            )}
          </Box>
          
          <Avatar
            src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=random`}
            alt={user.username}
            sx={{ width: 120, height: 120, mx: 'auto', mb: 2 }}
          />
          <Typography variant="h4" gutterBottom>
            {user.username}
          </Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            {user.email}
          </Typography>
          {user.bio && (
            <Typography variant="body1" sx={{ mt: 2 }}>
              {user.bio}
            </Typography>
          )}
        </Box>

        {/* Articles Section */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            {user._id === localStorage.getItem('userId') ? 'My Articles' : `${user.username}'s Articles`}
          </Typography>
          <Grid container spacing={3}>
            {articles.map((article) => (
              <Grid key={article._id} sx={{ width: { xs: '100%', md: '50%' }, p: 1.5 }}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      cursor: 'pointer'
                    },
                  }}
                  onClick={() => navigate(`/article/${article._id}`)}
                >
                  <CardMedia
                    component="img"
                    height="200"
                    image={article.image || `https://picsum.photos/seed/${article._id}/800/600`}
                    alt={article.title}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ mb: 2 }}>
                      {article.tags?.map((tag) => (
                        <Chip
                          key={tag._id}
                          label={tag.name}
                          size="small"
                          sx={{ mr: 1, mb: 1 }}
                        />
                      ))}
                    </Box>
                    <Typography
                      gutterBottom
                      variant="h5"
                      component="h2"
                      sx={{ fontWeight: 'bold' }}
                    >
                      {article.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        mb: 2,
                      }}
                    >
                      {article.content}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(article.createdAt).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {articles.length === 0 && (
              <Box sx={{ width: '100%', textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary">
                  No articles yet
                </Typography>
              </Box>
            )}
          </Grid>
        </Box>
      </Paper>

      {/* Edit Profile Dialog */}
      <Dialog open={editDialogOpen} onClose={handleEditClose} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          {updateSuccess && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Profile updated successfully!
            </Alert>
          )}
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Username"
              name="username"
              value={editFormData.username}
              onChange={handleInputChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={editFormData.email}
              onChange={handleInputChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Bio"
              name="bio"
              multiline
              rows={4}
              value={editFormData.bio}
              onChange={handleInputChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Avatar URL"
              name="avatar"
              value={editFormData.avatar}
              onChange={handleInputChange}
              margin="normal"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditClose}>Cancel</Button>
          <Button onClick={handleUpdateProfile} variant="contained" color="primary">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteClose}>
        <DialogTitle>Delete Account</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete your account? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose}>Cancel</Button>
          <Button onClick={handleDeleteAccount} variant="contained" color="error">
            Delete Account
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Profile; 