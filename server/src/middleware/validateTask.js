export function validateTask(req, res, next) {
    const { name, subject, date, completed } = req.body;

    if (
        typeof name !== "string" ||
        name.trim() === "" ||
        typeof subject !== "string" ||
        subject.trim() === "" ||
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        typeof completed !== "boolean"
    ) {
        return res.status(400).json({
            message: "Invalid task data. Required fields: name, subject, date, completed."
        });
    }

    next();
}
