import React, { useState, useRef } from 'react';
import { PhotoIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { useUser } from '../contexts/UserContext';
import PostList from '../components/PostList';

const Profile = () => {
  const { userData } = useUser();
  const [body, setBody] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file && (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/jpg')) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please select a valid image file (PNG, JPG, or JPEG)');
    }
  };

  const handleSubmit = async () => {
    try {
      if (!body && !image) {
        alert('Please add either text or an image to create a post');
        return;
      }

      setLoading(true);
      const token = localStorage.getItem('Token');
      if (!token) {
        throw new Error('No token found');
      }

      const formData = new FormData();
      if (body) formData.append('body', body);
      if (image) formData.append('image', image);

      const response = await fetch('https://linked-posts.routemisr.com/posts', {
        method: 'POST',
        headers: { token: token },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Failed to create post');
      }

      setBody('');
      setImage(null);
      setPreview('');
      setRefreshTrigger(prev => prev + 1);
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Create Post Card */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 mb-8 overflow-hidden shadow-2xl">
          <div className="p-6">
            <div className="flex items-center space-x-4 mb-6">
              <img
                src={userData?.photo || '/default-avatar.png'}
                alt="Your avatar"
                className="w-12 h-12 rounded-full object-cover ring-2 ring-blue-500/30"
              />
              <div>
                <h3 className="font-semibold text-white">Create New Post</h3>
                <p className="text-sm text-gray-400">Share something with your community</p>
              </div>
            </div>
            
            <textarea
              placeholder="What's on your mind?"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              rows={4}
            />
            
            {preview && (
              <div className="mt-4">
                <img 
                  src={preview} 
                  alt="Preview" 
                  className="max-w-full h-auto rounded-lg object-cover max-h-64" 
                />
              </div>
            )}

            <div className="flex items-center justify-between mt-6">
              <div className="flex items-center space-x-4">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  hidden
                  ref={fileInputRef}
                  onChange={handleImageChange}
                />
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-colors duration-200"
                >
                  <PhotoIcon className="w-5 h-5" />
                  <span className="text-sm">Add Photo</span>
                </button>

                {image && (
                  <button
                    onClick={() => {
                      setImage(null);
                      setPreview('');
                    }}
                    className="px-3 py-2 text-sm text-red-400 hover:text-red-300 transition-colors duration-200"
                  >
                    Remove Photo
                  </button>
                )}
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading || (!body && !image)}
                className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Posting...</span>
                  </>
                ) : (
                  <>
                    <PaperAirplaneIcon className="w-4 h-4" />
                    <span>Post</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Posts List */}
        <PostList refreshTrigger={refreshTrigger} />
      </div>
    </div>
  );
};

export default Profile;