const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message || 'Server Error';

    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid resource identifier';
    } else if (err.code === 11000) {
        statusCode = 400;
        message = 'Duplicate value entered';
    } else if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors)
            .map((val) => val.message)
            .join(', ');
    }

    if (process.env.NODE_ENV === 'production' && statusCode === 500) {
        message = 'Server Error';
    }

    res.status(statusCode).json({
        message,
        stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
    });
};

const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

module.exports = { errorHandler, notFound };
