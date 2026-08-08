import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Grid2,
  Paper,
  Typography,
  Box,
  Chip,
  Button,
  CircularProgress,
  Divider,
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import PersonIcon from '@mui/icons-material/Person';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/listings/${id}`);
        setListing(res.data);
      } catch (err) {
        console.log(err);
        showToast('Could not load listing', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id, showToast]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!listing) {
    return (
      <Container sx={{ mt: 4, textAlign: 'center' }}>
        <Typography variant="h6">Listing not found</Typography>
        <Button onClick={() => navigate('/')} sx={{ mt: 2 }}>
          Back to home
        </Button>
      </Container>
    );
  }

  const isOwner = user && listing.seller._id === user.id;

  return (
    <Container maxWidth="lg" sx={{ mt: 3, mb: 4 }}>
      <Grid2 container spacing={3}>
        {/* Left: Images */}
        <Grid2 item xs={12} md={7}>
          <Paper sx={{ p: 1 }}>
            <Box
              component="img"
              src={listing.images[activeImage].url}
              alt={listing.title}
              sx={{
                width: '100%',
                height: 400,
                objectFit: 'contain',
                backgroundColor: '#f5f5f5',
              }}
            />

            {/* Thumbnail strip */}
            {listing.images.length > 1 && (
              <Box sx={{ display: 'flex', gap: 1, mt: 1, overflowX: 'auto' }}>
                {listing.images.map((img, i) => (
                  <Box
                    key={i}
                    component="img"
                    src={img.url}
                    onClick={() => setActiveImage(i)}
                    sx={{
                      width: 80,
                      height: 80,
                      objectFit: 'cover',
                      cursor: 'pointer',
                      border: activeImage === i ? '2px solid #002f34' : '2px solid transparent',
                    }}
                  />
                ))}
              </Box>
            )}
          </Paper>
        </Grid2>

        {/* Right: Details */}
        <Grid2 item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#002f34' }}>
              ₹ {listing.price.toLocaleString('en-IN')}
            </Typography>

            <Typography variant="h6" sx={{ mt: 1 }}>
              {listing.title}
            </Typography>

            <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={listing.category} />
              <Chip label={listing.condition} variant="outlined" />
              {listing.isSold && <Chip label="SOLD" color="error" />}
            </Box>

            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', color: 'gray' }}>
              <LocationOnIcon sx={{ fontSize: 18, mr: 0.5 }} />
              <Typography variant="body2">{listing.location}</Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
              Description
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>
              {listing.description}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
              Seller Details
            </Typography>

            <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <PersonIcon fontSize="small" />
              <Typography variant="body2">{listing.seller.name}</Typography>
            </Box>

            <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <PhoneIcon fontSize="small" />
              <Typography variant="body2">{listing.seller.phone}</Typography>
            </Box>

            <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <EmailIcon fontSize="small" />
              <Typography variant="body2">{listing.seller.email}</Typography>
            </Box>

            {isOwner && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="caption" color="primary">
                  This is your listing. Manage it from "My Listings".
                </Typography>
              </>
            )}
          </Paper>
        </Grid2>
      </Grid2>
    </Container>
  );
};

export default ProductDetail;