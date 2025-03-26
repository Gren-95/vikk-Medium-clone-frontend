const Tag = require('../models/Tag');
const { OK, CREATED, NO_CONTENT, BAD_REQUEST, NOT_FOUND, INTERNAL_SERVER_ERROR } = require('../utils/httpResponses');

exports.getAllTags = async (req, res) => {
    try {
        const tags = await Tag.find();
        res.status(OK.code).json({
            status: OK.code,
            message: OK.message,
            data: tags
        });
    } catch (error) {
        res.status(INTERNAL_SERVER_ERROR.code).json({
            status: INTERNAL_SERVER_ERROR.code,
            message: INTERNAL_SERVER_ERROR.message,
            error: error.message
        });
    }
};

exports.createTag = async (req, res) => {
    try {
        const tag = new Tag(req.body);
        const newTag = await tag.save();
        const location = `/tags/${newTag._id}`;
        res.location(location);
        res.status(CREATED.code).json({
            status: CREATED.code,
            message: CREATED.message,
            data: newTag
        });
    } catch (error) {
        res.status(BAD_REQUEST.code).json({
            status: BAD_REQUEST.code,
            message: BAD_REQUEST.message,
            error: error.message
        });
    }
};

exports.getTag = async (req, res) => {
    try {
        const tag = await Tag.findById(req.params.id);
        if (!tag) {
            return res.status(NOT_FOUND.code).json({
                status: NOT_FOUND.code,
                message: 'Tag not found'
            });
        }
        res.status(OK.code).json({
            status: OK.code,
            message: OK.message,
            data: tag
        });
    } catch (error) {
        res.status(INTERNAL_SERVER_ERROR.code).json({
            status: INTERNAL_SERVER_ERROR.code,
            message: INTERNAL_SERVER_ERROR.message,
            error: error.message
        });
    }
};

exports.updateTag = async (req, res) => {
    try {
        const tag = await Tag.findById(req.params.id);
        if (!tag) {
            return res.status(NOT_FOUND.code).json({
                status: NOT_FOUND.code,
                message: 'Tag not found'
            });
        }

        Object.assign(tag, req.body);
        const updatedTag = await tag.save();
        
        res.status(OK.code).json({
            status: OK.code,
            message: 'Tag updated successfully',
            data: updatedTag
        });
    } catch (error) {
        res.status(BAD_REQUEST.code).json({
            status: BAD_REQUEST.code,
            message: BAD_REQUEST.message,
            error: error.message
        });
    }
};

exports.deleteTag = async (req, res) => {
    try {
        const tag = await Tag.findById(req.params.id);
        if (!tag) {
            return res.status(NOT_FOUND.code).json({
                status: NOT_FOUND.code,
                message: 'Tag not found'
            });
        }

        await tag.deleteOne();
        res.status(NO_CONTENT.code).json({
            status: NO_CONTENT.code,
            message: 'Tag deleted successfully'
        });
    } catch (error) {
        res.status(INTERNAL_SERVER_ERROR.code).json({
            status: INTERNAL_SERVER_ERROR.code,
            message: INTERNAL_SERVER_ERROR.message,
            error: error.message
        });
    }
};
