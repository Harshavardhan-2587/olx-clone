import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Box,
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

const MyListings = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  
  
  useEffect(() => {
    
  const fetchMyListings = async () => {
    try {
      const res = await api.get('/listings/my-listings');
        setListings(res.data);
        } catch (err) {
        console.log(err);
        } finally {
        setLoading(false);
     }
    };


    fetchMyListings();
  }, []);

  

  const handleToggleSold = async (id) => {
    try {
      const res = await api.patch(`/listings/${id}/sold`);
      // update the listing in our local state
      setListings(
        listings.map((l) => (l._id === id ? res.data : l))
      );
      showToast(
        res.data.isSold ? 'Marked as sold' : 'Marked as available',
        'success'
      );
    } catch (err) {
      console.log(err);
      showToast('Could not update', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/listings/${deleteId}`);
      setListings(listings.filter((l) => l._id !== deleteId));
      showToast('Listing deleted', 'success');
    } catch (err) {
      console.log(err);
      showToast('Could not delete', 'error');
    } finally {
      setDeleteId(null);
    }
  };


  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 3, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" sx={{ color: '#002f34', fontWeight: 'bold' }}>
          My Listings
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate('/upload')}
          sx={{ backgroundColor: '#002f34' }}
        >
          + Post New Ad
        </Button>
      </Box>

      {listings.length === 0 ? (
        <Box sx={{ textAlign: 'center', mt: 8 }}>
          <Typography variant="h6" color="text.secondary">
            You haven't posted any listings yet
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/upload')}
            sx={{ mt: 2, backgroundColor: '#002f34' }}
          >
            Post your first ad
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {listings.map((listing) => (
            <Grid item xs={12} sm={6} md={4} key={listing._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="160"
                  image={listing.images[0]?.url}
                  alt={listing.title}
                  sx={{ objectFit: 'cover' }}
                />

                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#002f34' }}>
                    ₹ {listing.price.toLocaleString('en-IN')}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {listing.title}
                  </Typography>

                  <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {listing.isSold && <Chip label="SOLD" color="error" size="small" />}
                  </Box>
                </CardContent>

                <CardActions sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                  <Button size="small" component={Link} to={`/listing/${listing._id}`}>
                    View
                  </Button>
                  <Button size="small" onClick={() => handleToggleSold(listing._id)}>
                    {listing.isSold ? 'Mark Available' : 'Mark Sold'}
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => setDeleteId(listing._id)}
                  >
                    Delete
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Listing?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This action cannot be undone. The listing and its images will be permanently removed.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MyListings;