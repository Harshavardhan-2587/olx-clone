import { Link } from 'react-router-dom';
import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';

const ListingCard = ({ listing }) => {
  // pick first image as cover
  const coverImage = listing.images && listing.images[0]
    ? listing.images[0].url
    : 'https://via.placeholder.com/300x200?text=No+Image';

  return (
    <Card
      component={Link}
      to={`/listing/${listing._id}`}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        textDecoration: 'none',
        '&:hover': { boxShadow: 6 },
      }}
    >
      <CardMedia
        component="img"
        height="180"
        image={coverImage}
        alt={listing.title}
        sx={{ objectFit: 'cover' }}
      />

      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#002f34' }}>
          ₹ {listing.price.toLocaleString('en-IN')}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            mt: 0.5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {listing.title}
        </Typography>

        <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          <Chip label={listing.category} size="small" />
          <Chip label={listing.condition} size="small" variant="outlined" />
        </Box>

        <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', color: 'gray' }}>
          <LocationOnIcon sx={{ fontSize: 16, mr: 0.5 }} />
          <Typography variant="caption">{listing.location}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ListingCard;