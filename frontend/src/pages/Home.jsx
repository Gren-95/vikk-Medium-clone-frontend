import { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  CardMedia,
  Box,
  Chip,
  Link,
  CircularProgress,
} from '@mui/material';
import { getArticles } from '../services/api';

const Home = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await getArticles();
        if (response.data && Array.isArray(response.data.data)) {
          setArticles(response.data.data);
        } else {
          console.error('Unexpected API response structure:', response.data);
          setError('Failed to load articles: Invalid data format');
        }
      } catch (err) {
        setError('Failed to fetch articles');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container>
        <Typography color="error" align="center">
          {error}
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        {articles.map((article) => (
          <Grid key={article._id} sx={{ width: { xs: '100%', md: '50%' }, p: 2 }}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                },
              }}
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
                <Link
                  component={RouterLink}
                  to={`/article/${article._id}`}
                  sx={{ textDecoration: 'none' }}
                >
                  <Typography
                    gutterBottom
                    variant="h5"
                    component="h2"
                    sx={{
                      fontWeight: 'bold',
                      '&:hover': {
                        color: 'primary.main',
                      },
                    }}
                  >
                    {article.title}
                  </Typography>
                </Link>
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
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary">
                    By {article.author?.username || 'Anonymous'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mx: 1 }}>
                    ·
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(article.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default Home; 