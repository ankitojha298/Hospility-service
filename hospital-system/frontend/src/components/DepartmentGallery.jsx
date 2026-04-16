import { useState, useEffect } from 'react';
import axios from 'axios';
import { PlayCircle, Image, Trash2, X } from 'lucide-react';
import VideoPlayer from './VideoPlayer';
import toast from 'react-hot-toast';

const DepartmentGallery = ({ departmentId, isAdmin = false, refreshTrigger = 0 }) => {
    const [mediaItems, setMediaItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMedia, setSelectedMedia] = useState(null);

    useEffect(() => {
        if (departmentId) {
            fetchMedia();
        }
    }, [departmentId, refreshTrigger]);

    const fetchMedia = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(`/api/media/department/${departmentId}`);
            setMediaItems(data);
        } catch (error) {
            console.error('Failed to load media');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this media?")) return;

        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            await axios.delete(`/api/media/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Media deleted");
            fetchMedia(); // Refresh grid
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete');
        }
    };

    if (!departmentId) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-gray-500 bg-gray-50 dark:bg-gray-800/20 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                <Image className="w-12 h-12 mb-3 text-gray-400" />
                <p>Select a department to view its media gallery.</p>
            </div>
        );
    }

    if (loading) return <div className="text-center py-10 animate-pulse text-pink-500 font-medium">Loading Gallery...</div>;

    if (mediaItems.length === 0) {
        return (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="bg-pink-50 dark:bg-pink-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Image className="w-8 h-8 text-pink-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Media Found</h3>
                <p className="text-gray-500 mt-1">This department doesn't have any uploaded photos or videos yet.</p>
            </div>
        );
    }

    return (
        <div>
            {/* Grid Layout taking advantage of CSS columns for masonry look or straightforward grid layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {mediaItems.map((media) => (
                    <div
                        key={media._id}
                        onClick={() => setSelectedMedia(media)}
                        className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-100 dark:border-gray-700 hover:-translate-y-1 block"
                    >
                        <div className="aspect-[4/3] w-full relative bg-gray-100 dark:bg-gray-900 overflow-hidden">
                            {media.mediaType === 'image' ? (
                                <img
                                    src={`http://localhost:5001${media.mediaUrl}`}
                                    alt={media.title}
                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 relative">
                                    <video className="absolute inset-0 w-full h-full object-cover opacity-60">
                                        <source src={`http://localhost:5001${media.mediaUrl}#t=0.1`} />
                                    </video>
                                    <PlayCircle className="w-16 h-16 text-white/90 group-hover:scale-110 transition-transform z-10 drop-shadow-lg" />
                                </div>
                            )}

                            {/* Overlay Gradient for Text Readability */}
                            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none"></div>

                            {/* Delete Action (Admin Only) */}
                            {isAdmin && (
                                <button
                                    onClick={(e) => handleDelete(media._id, e)}
                                    className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md transform hover:scale-105"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* Title and Badge */}
                        <div className="absolute bottom-0 inset-x-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform">
                            <div className="flex items-center gap-2 mb-1">
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded backdrop-blur-md ${media.mediaType === 'image' ? 'bg-blue-500/80 text-white' : 'bg-purple-500/80 text-white'
                                    }`}>
                                    {media.mediaType}
                                </span>
                            </div>
                            <h4 className="text-white font-bold text-lg leading-tight line-clamp-1 group-hover:text-pink-300 transition-colors">{media.title}</h4>
                            {media.description && (
                                <p className="text-gray-300 text-sm mt-1 line-clamp-1 opacity-0 group-hover:opacity-100 transition-opacity delay-75">{media.description}</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Lightbox / Video Player Modal */}
            {selectedMedia && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md transition-opacity">
                    <div className="absolute inset-0" onClick={() => setSelectedMedia(null)}></div>

                    <button
                        onClick={() => setSelectedMedia(null)}
                        className="absolute top-6 right-6 text-white/70 hover:text-white bg-black/50 hover:bg-black/80 p-3 rounded-full transition-all focus:outline-none z-[60] group border border-white/10"
                    >
                        <X className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    </button>

                    <div className="relative z-10 w-full max-w-5xl bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
                        <div className="w-full md:w-2/3 bg-black flex items-center justify-center p-0 md:p-6 min-h-[50vh] md:min-h-0 relative">
                            {selectedMedia.mediaType === 'image' ? (
                                <img
                                    src={`http://localhost:5001${selectedMedia.mediaUrl}`}
                                    className="max-w-full max-h-[80vh] object-contain mx-auto rounded-lg shadow-2xl"
                                    alt={selectedMedia.title}
                                />
                            ) : (
                                <VideoPlayer src={selectedMedia.mediaUrl} />
                            )}
                        </div>
                        <div className="w-full md:w-1/3 bg-gray-900 p-8 md:border-l border-gray-800 flex flex-col">
                            <span className={`inline-block w-fit text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-4 ${selectedMedia.mediaType === 'image' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                                }`}>
                                {selectedMedia.mediaType} File
                            </span>
                            <h2 className="text-2xl font-bold text-white mb-4 leading-tight">{selectedMedia.title}</h2>
                            <div className="flex-1">
                                <h3 className="text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wide">Description</h3>
                                <p className="text-gray-300 leading-relaxed text-sm">
                                    {selectedMedia.description || <span className="italic opacity-50">No description provided for this media item.</span>}
                                </p>
                            </div>
                            <div className="mt-8 pt-6 border-t border-gray-800 text-xs text-gray-500">
                                Uploaded on {new Date(selectedMedia.createdAt).toLocaleDateString(undefined, {
                                    year: 'numeric', month: 'long', day: 'numeric'
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DepartmentGallery;
