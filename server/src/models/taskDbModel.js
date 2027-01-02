import pool from "../db.js"

export async function getTaskById(id) {
    const result = await pool.query(
        `SELECT id, name, user_id, subject_id,
                date::text AS date, completed
         FROM tasks WHERE id = $1`,
        [id]
    )

    return result.rows[0]
}


export async function getAllTasks(subject, page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const result = await pool.query(
        `SELECT t.id, t.name, t.user_id, t.subject_id,
                s.name AS subject,
                t.date::text AS date, t.completed
         FROM tasks t
         JOIN subjects s ON t.subject_id = s.id
         WHERE ($3::text IS NULL OR s.name = $3)
         ORDER BY t.id
         LIMIT $1 OFFSET $2`,
        [limit, offset, subject || null]
    );

    const countResult = await pool.query(
        `SELECT COUNT(*) AS total
         FROM tasks t
         JOIN subjects s ON t.subject_id = s.id
         WHERE ($1::text IS NULL OR s.name = $1)`,
        [subject || null]
    );

    return {
        page: page,
        limit: limit,
        total: Number(countResult.rows[0].total),
        data: result.rows
    };
}

export async function createTask(data) {
    const result = await pool.query(
        `INSERT INTO tasks (name, user_id, subject_id, date)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, user_id, subject_id,
                   date::text AS date, completed`,
        [data.name, data.user_id, data.subject_id, data.date]
    );

    return result.rows[0]
}

export async function updateTask(id, data) {
    const result = await pool.query(
        `UPDATE tasks
         SET name = $1,
             user_id = $2,
             subject_id = $3,
             date = $4,
             completed = $5
         WHERE id = $6
         RETURNING id, name, user_id, subject_id,
                   date::text AS date, completed`,
        [data.name, data.user_id, data.subject_id,
         data.date, data.completed, id]
    )

    return result.rows[0]
}

export async function deleteTask(id) {
    const result = await pool.query(
        `DELETE FROM tasks WHERE id = $1`,
        [id]
    )

    return result.rowCount > 0
}