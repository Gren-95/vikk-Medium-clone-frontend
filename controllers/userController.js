const User = require('../models/User');
const { OK, CREATED, NO_CONTENT, BAD_REQUEST, NOT_FOUND, INTERNAL_SERVER_ERROR } = require('../utils/httpResponses');

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.status(OK.code).json({
            status: OK.code,
            message: OK.message,
            data: users
        });
    } catch (error) {
        res.status(INTERNAL_SERVER_ERROR.code).json({
            status: INTERNAL_SERVER_ERROR.code,
            message: INTERNAL_SERVER_ERROR.message,
            error: error.message
        });
    }
};

exports.createUser = async (req, res) => {
    try {
        const user = new User(req.body);
        const newUser = await user.save();
        const location = `/users/${newUser._id}`;
        res.location(location);
        res.status(CREATED.code).json({
            status: CREATED.code,
            message: CREATED.message,
            data: newUser
        });
    } catch (error) {
        res.status(BAD_REQUEST.code).json({
            status: BAD_REQUEST.code,
            message: BAD_REQUEST.message,
            error: error.message
        });
    }
};

exports.getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(NOT_FOUND.code).json({
                status: NOT_FOUND.code,
                message: 'User not found'
            });
        }
        res.status(OK.code).json({
            status: OK.code,
            message: OK.message,
            data: user
        });
    } catch (error) {
        res.status(INTERNAL_SERVER_ERROR.code).json({
            status: INTERNAL_SERVER_ERROR.code,
            message: INTERNAL_SERVER_ERROR.message,
            error: error.message
        });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(NOT_FOUND.code).json({
                status: NOT_FOUND.code,
                message: 'User not found'
            });
        }

        // Check if the user is updating their own profile
        if (user._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this user' });
        }

        // Remove password from update if it exists
        if (req.body.password) {
            delete req.body.password;
        }

        Object.assign(user, req.body);
        const updatedUser = await user.save();
        
        res.status(OK.code).json({
            status: OK.code,
            message: 'User updated successfully',
            data: updatedUser
        });
    } catch (error) {
        res.status(BAD_REQUEST.code).json({
            status: BAD_REQUEST.code,
            message: BAD_REQUEST.message,
            error: error.message
        });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(NOT_FOUND.code).json({
                status: NOT_FOUND.code,
                message: 'User not found'
            });
        }

        // Check if the user is deleting their own profile
        if (user._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this user' });
        }

        await user.deleteOne();
        res.status(NO_CONTENT.code).json({
            status: NO_CONTENT.code,
            message: 'User deleted successfully'
        });
    } catch (error) {
        res.status(INTERNAL_SERVER_ERROR.code).json({
            status: INTERNAL_SERVER_ERROR.code,
            message: INTERNAL_SERVER_ERROR.message,
            error: error.message
        });
    }
};
