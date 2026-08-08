import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  TextField,
  MenuItem,
  Box,
  CircularProgress,
  Pagination,
  InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import api from '../api/axios';
import ListingCard from '../components/ListingCard';

const categories = [
  'Electronics',
  'Vehicles',
  'Furniture',
  'Fashion',
  'Books',
  'Property',
  'Mobiles',
  'Others',
];

const Home = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch listings whenever filters or page change
  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 12 };
        if (search) params.search = search;
        if (category) params.category = category;

        const res = await api.get('/listings', { params });
        setListings(res.data.listings);
        setTotalPages(res.data.totalPages);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [search, category, page]);

  // Reset page when filter changes (handled in event handler, not effect)
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setPage(1);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 3, mb: 4 }}>
      {/* Search and filter bar */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search listings..."
          value={search}
          onChange={handleSearchChange}
          sx={{ flexGrow: 1, minWidth: 250, backgroundColor: 'white' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />

        <TextField
          select
          label="Category"
          value={category}
          onChange={handleCategoryChange}
          sx={{ minWidth: 180, backgroundColor: 'white' }}
        >
          <MenuItem value="">All Categories</MenuItem>
          {categories.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {cat}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <Typography variant="h5" sx={{ mb: 2, color: '#002f34' }}>
        Fresh Recommendations
      </Typography>

      {/* Loading state */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress />
        </Box>
      ) : listings.length === 0 ? (
        <Box sx={{ textAlign: 'center', mt: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No listings found
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={2}>
            {listings.map((listing) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={listing._id}>
                <ListingCard listing={listing} />
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(e, value) => setPage(value)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default Home;