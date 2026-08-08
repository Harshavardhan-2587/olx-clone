import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  MenuItem,
  Box,
  Grid2,
  IconButton,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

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

const conditions = ['New', 'Used'];

const Upload = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [location, setLocation] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    if (files.length + images.length > 5) {
      showToast('You can upload max 5 images', 'error');
      return;
    }

    // basic file size check (5MB each)
    for (let i = 0; i < files.length; i++) {
      if (files[i].size > 5 * 1024 * 1024) {
        showToast(`${files[i].name} is too large (max 5MB)`, 'error');
        return;
      }
    }

    setImages([...images, ...files]);
  };

  const removeImage = (index) => {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !description || !price || !category || !condition || !location) {
      showToast('Please fill all fields', 'error');
      return;
    }

    if (images.length === 0) {
      showToast('Please upload at least one image', 'error');
      return;
    }

    setLoading(true);
    try {
      // build FormData since we are uploading files
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('category', category);
      formData.append('condition', condition);
      formData.append('location', location);

      for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i]);
      }

      const res = await api.post('/listings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      showToast('Listing posted successfully', 'success');
      navigate(`/listing/${res.data._id}`);
    } catch (err) {
      console.log(err);
      const msg = err.response?.data?.message || 'Failed to post listing';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" sx={{ mb: 3, color: '#002f34', fontWeight: 'bold' }}>
          Post Your Ad
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            rows={4}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="Price (₹)"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            sx={{ mb: 2 }}
          />

          <TextField
            select
            fullWidth
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            sx={{ mb: 2 }}
          >
            {categories.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label="Condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            sx={{ mb: 2 }}
          >
            {conditions.map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            sx={{ mb: 2 }}
          />

          {/* Image upload */}
          <Box sx={{ mb: 2 }}>
            <Button
              component="label"
              variant="outlined"
              startIcon={<CloudUploadIcon />}
              sx={{ color: '#002f34', borderColor: '#002f34' }}
            >
              Upload Images (max 5)
              <input
                type="file"
                hidden
                multiple
                accept="image/*"
                onChange={handleImageChange}
              />
            </Button>
            <Typography variant="caption" sx={{ ml: 2, color: 'gray' }}>
              {images.length} of 5 selected
            </Typography>
          </Box>

          {/* Image previews */}
          {images.length > 0 && (
            <Grid2 container spacing={1} sx={{ mb: 2 }}>
              {images.map((img, i) => (
                <Grid2 item xs={4} sm={3} md={2} key={i}>
                  <Box sx={{ position: 'relative' }}>
                    <Box
                      component="img"
                      src={URL.createObjectURL(img)}
                      sx={{
                        width: '100%',
                        height: 100,
                        objectFit: 'cover',
                        borderRadius: 1,
                      }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => removeImage(i)}
                      sx={{
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        backgroundColor: 'white',
                        '&:hover': { backgroundColor: 'white' },
                      }}
                    >
                      <DeleteIcon fontSize="small" color="error" />
                    </IconButton>
                  </Box>
                </Grid2>
              ))}
            </Grid2>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            sx={{ backgroundColor: '#002f34', mt: 2 }}
          >
            {loading ? 'Posting...' : 'Post Ad'}
          </Button>
        </form>
      </Paper>
    </Container>
  );
};

export default Upload;