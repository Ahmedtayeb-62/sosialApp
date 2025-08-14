import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import avatar from "../assets/default-profile.png";
const UserProfile = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const name = searchParams.get("name");
    const photo = searchParams.get("photo");

    if (!name || !photo) {
      if (id === "default") {
        setUser({
          name: "Default User",
          photo: "/default-avatar.png",
        });
      } else {
        setUser(null);
      }
    } else {
      setUser({
        name: decodeURIComponent(name),
        photo: decodeURIComponent(photo),
      });
    }
    setLoading(false);
  }, [searchParams, id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <h1 className="text-2xl font-bold mb-2">User Not Found</h1>
          <p>The user profile you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br pt-20 from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 overflow-hidden shadow-2xl">
          <div className="p-8 text-center">
            <img
              src={avatar}
              alt={user.name}
              className="w-32 h-32 rounded-full object-cover mx-auto mb-6 border-4 border-blue-500/30"
              onError={(e) => {
                e.target.src = { avatar };
              }}
            />
            <h1 className="text-3xl font-bold text-white mb-2">{user.name}</h1>
            <p className="text-gray-400">User Profile</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
