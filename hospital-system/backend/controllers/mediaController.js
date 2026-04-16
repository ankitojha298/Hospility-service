import DepartmentMedia from '../models/DepartmentMedia.js';
import fs from 'fs';
import path from 'path';

// @desc    Upload new department media metadata
// @route   POST /api/media
// @access  Private/Admin
export const uploadDepartmentMedia = async (req, res) => {
    try {
        const { departmentId, mediaType, mediaUrl, title, description } = req.body;

        const media = new DepartmentMedia({
            department: departmentId,
            mediaType,
            mediaUrl,
            title,
            description,
            uploadedBy: req.user._id
        });

        const createdMedia = await media.save();
        res.status(201).json(createdMedia);
    } catch (error) {
        console.error("Error creating media:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all media for a specific department
// @route   GET /api/media/department/:departmentId
// @access  Public
export const getDepartmentMedia = async (req, res) => {
    try {
        let query = {};
        if (req.params.departmentId && req.params.departmentId !== 'all') {
            query.department = req.params.departmentId;
        }
        const media = await DepartmentMedia.find(query).sort({ createdAt: -1 });
        res.json(media);
    } catch (error) {
        console.error("Error fetching media:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete media
// @route   DELETE /api/media/:id
// @access  Private/Admin
export const deleteMedia = async (req, res) => {
    try {
        const media = await DepartmentMedia.findById(req.params.id);

        if (media) {
            // Attempt to remove file from filesystem if it is a local upload
            try {
                if (media.mediaUrl.startsWith('/uploads/')) {
                    const filePath = path.join(path.resolve(), media.mediaUrl);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                    }
                }
            } catch (err) {
                console.error("Failed to delete physical file:", err);
            }

            await DepartmentMedia.findByIdAndDelete(media._id);
            res.json({ message: 'Media removed successfully' });
        } else {
            res.status(404).json({ message: 'Media not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
