export default function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err.code === '23503') {
        return res.status(400).json({
            error: 'Referenced record does not exist'
        });
    }

    if (err.code === '23505') {
        return res.status(409).json({
            error: 'Record already exists'
        });
    }

    if (err.status === 400) {
        return res.status(400).json({
            error: 'Invalid request'
        });
    }

    return res.status(500).json({
        error: 'Internal server error'
    });
}