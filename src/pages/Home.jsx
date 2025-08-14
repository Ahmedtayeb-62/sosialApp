import  { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartIcon, ChatBubbleOvalLeftIcon, XMarkIcon, PaperAirplaneIcon, EllipsisVerticalIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { useUser } from '../contexts/UserContext';
import { format } from 'date-fns';
import avatar from '../assets/default-profile.png';
const COMMENTS_PER_PAGE = 6;

const Home = () => {
  const navigate = useNavigate();
  const { userData } = useUser();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [likedPosts, setLikedPosts] = useState({});
  const [paginationInfo, setPaginationInfo] = useState(null);
  const [page, setPage] = useState(1);
  const [visibleComments, setVisibleComments] = useState({});
  const observerRef = useRef(null);
  const lastPostRef = useRef(null);
  const [newComment, setNewComment] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [editingComment, setEditingComment] = useState(null);
  const [editCommentContent, setEditCommentContent] = useState('');
  const [editCommentLoading, setEditCommentLoading] = useState(false);
  const [showCommentMenu, setShowCommentMenu] = useState(null);

  const getToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('Token');
    }
    return null;
  };

  const navigateToUserProfile = (userId, userName, userPhoto) => {
    navigate(`/user/${userId}?name=${encodeURIComponent(userName)}&photo=${encodeURIComponent(userPhoto || '')}`);
  };

  const handleExpandClick = (postId) => {
    setExpandedId(expandedId === postId ? null : postId);
    if (!visibleComments[postId]) {
      setVisibleComments(prev => ({ ...prev, [postId]: COMMENTS_PER_PAGE }));
    }
  };

  const handleShowMoreComments = (postId) => {
    setVisibleComments(prev => ({
      ...prev,
      [postId]: (prev[postId] || COMMENTS_PER_PAGE) + COMMENTS_PER_PAGE,
    }));
  };

  const handleLikeClick = (postId) => {
    setLikedPosts(prev => {
      const newLikedPosts = { ...prev, [postId]: !prev[postId] };
      if (typeof window !== 'undefined') {
        localStorage.setItem('likedPosts', JSON.stringify(newLikedPosts));
      }
      return newLikedPosts;
    });
  };

  const handleImageClick = (imageUrl) => {
    setSelectedImage(imageUrl);
  };

  const handleCloseModal = () => {
    setSelectedImage(null);
  };

  const handleEditCommentSubmit = async (postId, commentId) => {
    const token = getToken();
    if (!token) {
      alert('Please log in to edit comments');
      return;
    }

    try {
      setEditCommentLoading(true);

      const response = await fetch(
        `https://linked-posts.routemisr.com/comments/${commentId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            token: token,
          },
          body: JSON.stringify({ content: editCommentContent }),
        }
      );

      if (!response.ok) throw new Error('Failed to update comment');

      setPosts(posts.map(post => {
        if (post._id === postId) {
          return {
            ...post,
            comments: post.comments.map(comment =>
              comment._id === commentId
                ? { ...comment, content: editCommentContent }
                : comment
            ),
          };
        }
        return post;
      }));

      setEditingComment(null);
      setEditCommentContent('');
    } catch (error) {
      console.error('Error updating comment:', error);
      alert('Failed to update comment');
    } finally {
      setEditCommentLoading(false);
    }
  };

  const handleCommentSubmit = async (postId) => {
    if (!newComment[postId]?.trim()) return;

    const token = getToken();
    if (!token) {
      alert('Please log in to comment');
      return;
    }

    try {
      setCommentLoading(prev => ({ ...prev, [postId]: true }));

      const response = await fetch('https://linked-posts.routemisr.com/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token: token,
        },
        body: JSON.stringify({
          content: newComment[postId],
          post: postId,
        }),
      });

      if (!response.ok) throw new Error('Failed to add comment');

      const data = await response.json();

      setPosts(posts.map(post => {
        if (post._id === postId) {
          return {
            ...post,
            comments: [...post.comments, data.comments[0]],
          };
        }
        return post;
      }));

      setNewComment(prev => ({ ...prev, [postId]: '' }));
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Failed to add comment');
    } finally {
      setCommentLoading(prev => ({ ...prev, [postId]: false }));
    }
  };

  const formatDate = (dateString) => {
    if (typeof window === 'undefined') {
      return new Date(dateString).toISOString().split('T')[0];
    }
    return format(new Date(dateString), 'MMM d, yyyy • h:mm a');
  };

  const fetchPosts = async (pageNumber) => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No token found');
      }

      const response = await fetch(
        `https://linked-posts.routemisr.com/posts?limit=10&page=${pageNumber}`,
        {
          headers: { token: token },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.log('Error fetching posts:', errorData);
        throw new Error('Failed to fetch posts');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching posts:', error);
      throw error;
    }
  };

  const loadMorePosts = useCallback(async () => {
    if (loadingMore || (paginationInfo && page >= paginationInfo.numberOfPages)) return;

    try {
      setLoadingMore(true);
      const data = await fetchPosts(page + 1);
      setPosts(prev => [...prev, ...data.posts]);
      setPaginationInfo(data.paginationInfo);
      setPage(prev => prev + 1);
    } catch (error) {
      setError('Failed to load more posts');
    } finally {
      setLoadingMore(false);
    }
  }, [page, loadingMore, paginationInfo]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLikedPosts = JSON.parse(localStorage.getItem('likedPosts') || '{}');
      setLikedPosts(savedLikedPosts);
    }
  }, []);

  useEffect(() => {
    const fetchInitialPosts = async () => {
      try {
        const data = await fetchPosts(1);
        setPosts(data.posts);
        setPaginationInfo(data.paginationInfo);
        setLoading(false);
      } catch (error) {
        setError('Failed to load posts');
        setLoading(false);
      }
    };

    fetchInitialPosts();
  }, []);

  useEffect(() => {
    if (loading || !lastPostRef.current) return;

    observerRef.current = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          loadMorePosts();
        }
      },
      { threshold: 0.5 }
    );

    observerRef.current.observe(lastPostRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loading, loadMorePosts]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center text-red-400">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {posts.map((post, index) => (
          <div
            key={post._id}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 mb-6 overflow-hidden hover:shadow-2xl transition-all duration-300"
            ref={index === posts.length - 1 ? lastPostRef : null}
          >
            {/* Post Header */}
            <div className="p-6 pb-4">
              <div className="flex items-center space-x-3">
                <img
                  src={post.user.photo || '/default-avatar.png'}
                  alt={post.user.name}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-blue-500/30 cursor-pointer hover:opacity-80 transition-opacity duration-200"
                  onClick={() => navigateToUserProfile(post.user._id, post.user.name, post.user.photo)}
                />
                <div>
                  <h3
                    className="font-semibold text-white cursor-pointer hover:text-blue-400 transition-colors duration-200"
                    onClick={() => navigateToUserProfile(post.user._id, post.user.name, post.user.photo)}
                  >
                    {post.user.name}
                  </h3>
                  <p className="text-sm text-gray-400">{formatDate(post.createdAt)}</p>
                </div>
              </div>
            </div>

            {/* Post Content */}
            {post.body && (
              <div className="px-6 pb-4">
                <p className="text-gray-200 leading-relaxed">{post.body}</p>
              </div>
            )}

            {/* Post Image */}
            {post.image && (
              <div className="relative group">
                <img
                  src={post.image}
                  alt="Post content"
                  className="w-full max-h-96 object-cover cursor-pointer transition-opacity duration-300 group-hover:opacity-90"
                  onClick={() => handleImageClick(post.image)}
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            )}

            {/* Post Actions */}
            <div className="p-6 pt-4">
              <div className="flex items-center space-x-4 mb-4">
                <button
                  onClick={() => handleLikeClick(post._id)}
                  className="flex items-center space-x-2 text-gray-400 hover:text-red-400 transition-colors duration-200"
                >
                  {likedPosts[post._id] ? (
                    <HeartSolid className="w-6 h-6 text-red-500" />
                  ) : (
                    <HeartIcon className="w-6 h-6" />
                  )}
                  <span className="text-sm">Like</span>
                </button>
                <button
                  onClick={() => handleExpandClick(post._id)}
                  className="flex items-center space-x-2 text-gray-400 hover:text-blue-400 transition-colors duration-200"
                >
                  <ChatBubbleOvalLeftIcon className="w-6 h-6" />
                  <span className="text-sm">Comment</span>
                </button>
              </div>

              {/* Comments Section */}
              {expandedId === post._id && (
                <div className="border-t border-gray-700 pt-6">
                  <h4 className="text-lg font-semibold text-white mb-4">Comments</h4>

                  {/* Add Comment */}
                  <div className="mb-6">
                    <div className="flex space-x-3">
                      <img
                        src={userData?.photo || '/default-avatar.png'}
                        alt="Your avatar"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="flex-1 relative">
                        <textarea
                          placeholder="Write a comment..."
                          value={newComment[post._id] || ''}
                          onChange={(e) => setNewComment(prev => ({ ...prev, [post._id]: e.target.value }))}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleCommentSubmit(post._id);
                            }
                          }}
                          className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          rows={2}
                        />
                        <button
                          onClick={() => handleCommentSubmit(post._id)}
                          disabled={commentLoading[post._id] || !newComment[post._id]?.trim()}
                          className="absolute bottom-2 right-2 p-2 text-blue-400 hover:text-blue-300 disabled:text-gray-500 transition-colors duration-200"
                        >
                          {commentLoading[post._id] ? (
                            <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <PaperAirplaneIcon className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Comments List */}
                  <div className="space-y-4">
                    {post.comments && post.comments.length > 0 ? (
                      [...post.comments]
                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                        .slice(0, visibleComments[post._id] || COMMENTS_PER_PAGE)
                        .map((comment) => (
                          <div key={comment._id} className="flex space-x-3">
                            <img
                              src={avatar}
                              alt={comment.commentCreator.name}
                              className="w-10 h-10 rounded-full object-cover flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity duration-200"
                              onClick={() => navigateToUserProfile(
                                comment.commentCreator._id,
                                comment.commentCreator.name,
                                comment.commentCreator.photo
                              )}
                            />
                            <div className="flex-1">
                              {editingComment === comment._id ? (
                                <div className="space-y-2">
                                  <textarea
                                    value={editCommentContent}
                                    onChange={(e) => setEditCommentContent(e.target.value)}
                                    className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-3 py-2 text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    rows={2}
                                    autoFocus
                                  />
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => handleEditCommentSubmit(post._id, comment._id)}
                                      disabled={editCommentLoading || !editCommentContent.trim()}
                                      className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors duration-200"
                                    >
                                      {editCommentLoading ? 'Saving...' : 'Save'}
                                    </button>
                                    <button
                                      onClick={() => {
                                        setEditingComment(null);
                                        setEditCommentContent('');
                                      }}
                                      className="px-3 py-1 bg-gray-600 text-white rounded-md text-sm hover:bg-gray-700 transition-colors duration-200"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="bg-gray-700/30 rounded-lg px-4 py-3 relative">
                                  <div className="flex items-center justify-between mb-1">
                                    <span
                                      className="font-semibold text-white text-sm cursor-pointer hover:text-blue-400 transition-colors duration-200"
                                      onClick={() => navigateToUserProfile(
                                        comment.commentCreator._id,
                                        comment.commentCreator.name,
                                        comment.commentCreator.photo
                                      )}
                                    >
                                      {comment.commentCreator.name}
                                    </span>
                                    {comment.commentCreator._id === userData?._id && (
                                      <div className="relative">
                                        <button
                                          onClick={() => setShowCommentMenu(showCommentMenu === comment._id ? null : comment._id)}
                                          className="text-gray-400 hover:text-white p-1"
                                        >
                                          <EllipsisVerticalIcon className="w-4 h-4" />
                                        </button>
                                        {showCommentMenu === comment._id && (
                                          <div className="absolute right-0 top-8 bg-gray-800 rounded-lg shadow-lg py-1 z-10 min-w-[100px]">
                                            <button
                                              onClick={() => {
                                                setEditingComment(comment._id);
                                                setEditCommentContent(comment.content);
                                                setShowCommentMenu(null);
                                              }}
                                              className="block w-full text-left px-3 py-1 text-sm text-gray-300 hover:bg-gray-700"
                                            >
                                              Edit
                                            </button>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                  <p className="text-gray-200 text-sm mb-2">{comment.content}</p>
                                  <p className="text-xs text-gray-500">{formatDate(comment.createdAt)}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                    ) : (
                      <p className="text-gray-400 text-center py-4">No comments yet</p>
                    )}

                    {post.comments?.length > (visibleComments[post._id] || COMMENTS_PER_PAGE) && (
                      <button
                        onClick={() => handleShowMoreComments(post._id)}
                        className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors duration-200"
                      >
                        Show more comments
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {loadingMore && (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={handleCloseModal}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors duration-200"
            >
              <XMarkIcon className="w-8 h-8" />
            </button>
            <img
              src={selectedImage}
              alt="Enlarged view"
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;