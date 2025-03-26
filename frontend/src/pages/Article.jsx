import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Chip,
  Avatar,
  Divider,
  CircularProgress,
  Paper,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';
import { getArticle, getArticleTags, addArticleTags, removeArticleTags } from '../services/api';
import TagAutocomplete from '../components/TagAutocomplete';

const Article = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditingTags, setIsEditingTags] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const [isAuthor, setIsAuthor] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      // If no ID is provided, redirect to home page
      if (!id) {
        navigate('/', { replace: true });
        return;
      }

      try {
        const response = await getArticle(id);
        if (response.data?.data) {
          const articleData = response.data.data;
          setArticle(articleData);
          setSelectedTags(articleData.tags || []);
          
          // Check if current user is the author
          const currentUserId = localStorage.getItem('userId');
          setIsAuthor(currentUserId === articleData.author?._id);
        } else {
          throw new Error('Invalid article data format');
        }
      } catch (err) {
        console.error('Error fetching article:', err);
        setError(
          err.response?.data?.message || 
          err.message || 
          'Failed to fetch article'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id, navigate]);

  const handleEditTags = () => {
    setIsEditingTags(true);
  };

  const handleTagsChange = (newTags) => {
    setSelectedTags(newTags);
  };

  const handleSaveTags = async () => {
    try {
      setError('');
      // Get current and new tag IDs
      const currentTagIds = article.tags.map(tag => tag._id);
      const newTagIds = selectedTags.map(tag => tag._id);
      
      // Find tags to add and remove
      const tagsToAdd = selectedTags.filter(tag => !currentTagIds.includes(tag._id));
      const tagsToRemove = article.tags.filter(tag => !newTagIds.includes(tag._id));

      // Update tags in sequence
      if (tagsToAdd.length > 0) {
        console.log('Adding tags:', tagsToAdd.map(tag => tag._id));
        const addResponse = await addArticleTags(id, tagsToAdd.map(tag => tag._id));
        if (!addResponse.data?.data) {
          throw new Error('Failed to add tags: No data received');
        }
        // Update article with new tags
        setArticle(prev => ({
          ...prev,
          tags: addResponse.data.data
        }));
      }
      
      if (tagsToRemove.length > 0) {
        console.log('Removing tags:', tagsToRemove.map(tag => tag._id));
        const removeResponse = await removeArticleTags(id, tagsToRemove.map(tag => tag._id));
        if (!removeResponse.data?.data) {
          throw new Error('Failed to remove tags: No data received');
        }
        // Update article with remaining tags
        setArticle(prev => ({
          ...prev,
          tags: removeResponse.data.data
        }));
      }

      // Fetch the latest article data to ensure we have the current state
      const articleResponse = await getArticle(id);
      if (articleResponse.data?.data) {
        setArticle(articleResponse.data.data);
        setSelectedTags(articleResponse.data.data.tags || []);
        setIsEditingTags(false);
      } else {
        throw new Error('Failed to fetch updated article');
      }
    } catch (err) {
      console.error('Error updating tags:', err);
      setError(err.response?.data?.message || err.message || 'Failed to update tags. Please try again.');
    }
  };

  const handleCancelEditTags = () => {
    setSelectedTags(article.tags || []);
    setIsEditingTags(false);
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="80vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error || !article) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper elevation={0} sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="error" variant="h6" gutterBottom>
            {error || 'Article not found'}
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
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h3"
            component="h1"
            gutterBottom
            sx={{ fontWeight: 'bold' }}
          >
            {article.title}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar
              src={article.author?.avatar}
              alt={article.author?.username}
              sx={{ mr: 2 }}
            />
            <Box>
              <Typography variant="subtitle1">
                {article.author?.username || 'Anonymous'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(article.createdAt).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
            <Box sx={{ flex: 1 }}>
              {article.tags?.map((tag) => (
                <Chip
                  key={tag._id}
                  label={tag.name}
                  size="small"
                  sx={{ mr: 1, mb: 1 }}
                />
              ))}
            </Box>
            {isAuthor && (
              <IconButton onClick={handleEditTags} size="small" sx={{ ml: 1 }}>
                <EditIcon />
              </IconButton>
            )}
          </Box>
          <Divider sx={{ my: 3 }} />
          <Typography
            variant="body1"
            sx={{
              lineHeight: 1.8,
              fontSize: '1.1rem',
            }}
          >
            {article.content}
          </Typography>
        </Box>
      </Paper>

      {/* Tag Edit Dialog */}
      <Dialog open={isEditingTags} onClose={handleCancelEditTags} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Tags</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TagAutocomplete
              value={selectedTags}
              onChange={handleTagsChange}
              error={error}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelEditTags}>Cancel</Button>
          <Button onClick={handleSaveTags} variant="contained" color="primary">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Article; 