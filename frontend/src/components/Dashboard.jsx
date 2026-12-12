import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import imageCompression from 'browser-image-compression';
import { WOOD_TYPES, SIZES, TEMPLE_STYLES } from '../constants/productOptions';

const Dashboard = ({ setAuth }) => {
  const [formData, setFormData] = useState({
    name: '',
    woodType: '',
    price: '',
    size: '',
    templeStyle: ''
  });
  const [images, setImages] = useState([null, null, null]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (index, e) => {
    const newImages = [...images];
    newImages[index] = e.target.files[0];
    setImages(newImages);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const formPayload = new FormData();
    formPayload.append('name', formData.name);
    formPayload.append('woodType', formData.woodType);
    formPayload.append('price', formData.price);
    if (formData.size) formPayload.append('size', formData.size);
    if (formData.templeStyle) formPayload.append('templeStyle', formData.templeStyle);

    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1200,
      useWebWorker: true
    };

    try {
      for (const img of images) {
        if (img) {
          const compressedFile = await imageCompression(img, options);
          formPayload.append('images', compressedFile, img.name);
        }
      }
    } catch (err) {
      console.error('Image compression error:', err);
      setMessage('Error compressing images. Please try again.');
      setLoading(false);
      return;
    }

    try {
      const token = sessionStorage.getItem('adminToken');
      await axios.post('/api/products', formPayload, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setMessage('Product added successfully!');
      setFormData({ name: '', woodType: '', price: '', size: '', templeStyle: '' });
      setImages([null, null, null]);
      [0, 1, 2].forEach((i) => {
        const el = document.getElementById(`image-${i}`);
        if (el) el.value = '';
      });
    } catch (err) {
      setMessage(`Error: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    setAuth(false);
  };

  return (
    <div className="max-w-4xl w-full bg-white border border-[#E2E8F0] shadow-sm rounded-2xl p-6 sm:p-8 text-[#0F172A]">
      <div className="flex flex-wrap gap-4 justify-between items-center mb-6 border-b border-[#E2E8F0] pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">Admin Dashboard</h2>
          <p className="text-xs text-[#64748B] mt-0.5">Publish new handcrafted wooden mandirs to the directory</p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="text-xs font-semibold px-3.5 py-2 border border-[#E2E8F0] text-[#0F172A] bg-[#F8FAFC] rounded-xl hover:bg-[#F1F5F9] transition-colors flex items-center gap-1.5"
          >
            ← View Store
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs font-semibold px-3.5 py-2 border border-red-200 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="bg-[#F8FAFC] p-5 sm:p-6 rounded-xl border border-[#E2E8F0]">
        <h3 className="text-base font-bold mb-4 text-[#0F172A]">Add New Product</h3>

        {message && (
          <div className={`mb-4 p-3 rounded-xl text-sm border ${message.includes('Error') ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">Product Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="block w-full bg-white border-[#E2E8F0] rounded-xl focus:border-[#D97706] text-sm p-3 border outline-none transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">Wood Type</label>
              <select
                name="woodType"
                value={formData.woodType}
                onChange={handleChange}
                className="block w-full bg-white border-[#E2E8F0] rounded-xl focus:border-[#D97706] text-sm p-3 border outline-none transition-colors cursor-pointer"
                required
              >
                <option value="">Select Wood Type</option>
                {WOOD_TYPES.map((wood) => (
                  <option key={wood} value={wood}>{wood}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">Size</label>
              <select
                name="size"
                value={formData.size}
                onChange={handleChange}
                className="block w-full bg-white border-[#E2E8F0] rounded-xl focus:border-[#D97706] text-sm p-3 border outline-none transition-colors cursor-pointer"
              >
                <option value="">Select Size</option>
                {SIZES.map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">Temple Style</label>
              <select
                name="templeStyle"
                value={formData.templeStyle}
                onChange={handleChange}
                className="block w-full bg-white border-[#E2E8F0] rounded-xl focus:border-[#D97706] text-sm p-3 border outline-none transition-colors cursor-pointer"
              >
                <option value="">Select Style</option>
                {TEMPLE_STYLES.map((style) => (
                  <option key={style} value={style}>{style}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">Price (₹)</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              className="block w-full md:w-1/2 bg-white border-[#E2E8F0] rounded-xl focus:border-[#D97706] text-sm p-3 border outline-none transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">Product Images (Up to 3)</label>
            <div className="space-y-2.5">
              {[0, 1, 2].map((i) => (
                <input
                  key={i}
                  id={`image-${i}`}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(i, e)}
                  className="flex w-full md:w-1/2 items-center p-2 border border-[#E2E8F0] rounded-xl text-sm text-[#64748B] bg-white file:mr-4 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#1E293B] file:text-white hover:file:bg-[#0F172A] transition-colors cursor-pointer"
                  required={i === 0}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full md:w-auto px-6 py-3 rounded-xl shadow-xs text-xs font-semibold transition-colors uppercase tracking-wider cursor-pointer ${
              loading ? 'bg-slate-400 text-white cursor-not-allowed' : 'bg-[#1E293B] hover:bg-[#0F172A] text-white'
            }`}
          >
            {loading ? 'Uploading...' : 'Publish Product'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Dashboard;
