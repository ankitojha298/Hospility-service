import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { UploadCloud, FileVideo, Image as ImageIcon, X } from 'lucide-react';

const MediaUpload = ({ onUploadSuccess }) => {
    const [departments, setDepartments] = useState([]);
    const [selectedDept, setSelectedDept] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState(null);
    const [mediaType, setMediaType] = useState('image'); // 'image' or 'video'
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState(null);

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            const { data } = await axios.get('/api/departments');
            setDepartments(data);
        } catch (error) {
            toast.error('Failed to load departments');
        }
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        setFile(selectedFile);

        // Check if video or image
        if (selectedFile.type.startsWith('video/')) {
            setMediaType('video');
        } else {
            setMediaType('image');
        }

        // Preview
        const objectUrl = URL.createObjectURL(selectedFile);
        setPreview(objectUrl);
    };

    const clearSelection = () => {
        setFile(null);
        setPreview(null);
        setTitle('');
        setDescription('');
        setMediaType('image');
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file || !selectedDept || !title) {
            toast.error('Please provide a file, department, and title');
            return;
        }

        const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
        if (!token) return toast.error('Unauthorized');

        try {
            setUploading(true);

            // 1. Upload the physical file
            const formData = new FormData();
            formData.append('image', file); // Multer expects 'image' field for both image/video in our updated config
            const uploadConfig = {
                headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` }
            };
            const { data: uploadData } = await axios.post('/api/upload', formData, uploadConfig);

            // 2. Save the metadata to our new DepartmentMedia collection
            const mediaData = {
                departmentId: selectedDept,
                mediaType,
                mediaUrl: uploadData.photoUrl,
                title,
                description
            };

            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.post('/api/media', mediaData, config);

            toast.success('Media uploaded successfully!');
            clearSelection();
            if (onUploadSuccess) onUploadSuccess();

        } catch (error) {
            toast.error(error.response?.data?.message || 'Error uploading media');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white flex items-center">
                <UploadCloud className="w-5 h-5 mr-2 text-pink-500" />
                Upload Department Media
            </h3>

            <form onSubmit={handleUpload} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Department</label>
                        <select
                            required
                            value={selectedDept}
                            onChange={e => setSelectedDept(e.target.value)}
                            className="w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white p-3 border focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition"
                        >
                            <option value="">Select Department...</option>
                            {departments.map(d => (
                                <option key={d._id} value={d._id}>{d.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Media Title</label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            className="w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white p-3 border focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition"
                            placeholder="e.g. New MRI Machine"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description (Optional)</label>
                    <textarea
                        rows="2"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        className="w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white p-3 border focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition resize-none"
                        placeholder="Brief description about this media..."
                    ></textarea>
                </div>

                {!file ? (
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors cursor-pointer relative">
                        <input
                            type="file"
                            accept="image/*,video/mp4,video/webm"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            required
                        />
                        <UploadCloud className="w-12 h-12 text-gray-400 mb-3" />
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Click or drag file to upload</p>
                        <p className="text-xs text-gray-500 mt-1">Supports JPG, PNG, MP4, WEBM</p>
                    </div>
                ) : (
                    <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-900 p-2">
                        <button
                            type="button"
                            onClick={clearSelection}
                            className="absolute top-4 right-4 z-10 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow-lg transition-transform hover:scale-110"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        {mediaType === 'image' ? (
                            <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
                        ) : (
                            <div className="w-full h-48 bg-black rounded-lg flex items-center justify-center">
                                <FileVideo className="w-16 h-16 text-white/50" />
                                <span className="absolute bottom-4 left-4 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">Video Ready</span>
                            </div>
                        )}
                        <div className="mt-3 px-2 pb-2 flex items-center gap-2">
                            {mediaType === 'image' ? <ImageIcon className="w-4 h-4 text-blue-500" /> : <FileVideo className="w-4 h-4 text-purple-500" />}
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">{file.name}</span>
                            <span className="text-xs text-gray-500 ml-auto">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={uploading || !file}
                    className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white py-3 rounded-lg font-bold shadow-md hover:shadow-lg disabled:opacity-50 transition-all flex justify-center items-center"
                >
                    {uploading ? 'Uploading & Saving...' : 'Confirm Upload'}
                </button>
            </form>
        </div>
    );
};

export default MediaUpload;
