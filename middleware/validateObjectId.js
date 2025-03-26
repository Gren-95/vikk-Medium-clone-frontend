const mongoose = require('mongoose');
const { BAD_REQUEST } = require('../utils/httpResponses');

const validateObjectId = (paramName = 'id') => (req, res, next) => {
    const id = req.params[paramName];
    
    if (!id) {
        return res.status(BAD_REQUEST.code).json({
            status: BAD_REQUEST.code,
            message: `${paramName} parameter is required`
        });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(BAD_REQUEST.code).json({
            status: BAD_REQUEST.code,
            message: `Invalid ${paramName} format`
        });
    }
    
    next();
};

module.exports = validateObjectId; 