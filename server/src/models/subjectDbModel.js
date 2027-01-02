import pool from '../db.js'

export async function getAllSubjects() {
  const result = await pool.query(`SELECT * FROM subjects ORDER BY id`)
  return result.rows
}

export async function getSubjectById(id) {
  const result = await pool.query(
    `SELECT * FROM subjects WHERE id = $1`,
    [id]
  )
  return result.rows[0]
}

export async function createSubject(data) {
  const result = await pool.query(
    `INSERT INTO subjects (name, description) VALUES ($1, $2) RETURNING *`,
    [data.name, data.description]
  )
  return result.rows[0]
}

export async function updateSubject(id, data) {
  const result = await pool.query(
    `UPDATE subjects SET name = $1, description = $2 WHERE id = $3 RETURNING *`,
    [data.name, data.description, id]
  )
  return result.rows[0]
}

export async function deleteSubject(id) {
  const result = await pool.query(
    `DELETE FROM subjects WHERE id = $1`,
    [id]
  )
  return result.rowCount > 0
}
