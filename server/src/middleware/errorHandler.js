export default function errorHandler(err, req, res, next) {
    console.error(err.message);

    if (err.status === 400) {
        return res.status(400).json({ message: "Invalid request" });
    }

    res.status(500).json({ message: "Internal server error" });
}