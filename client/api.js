"use strict"

window.StudyAPI = {
    async request(path, method = "GET", data) {
        const options = {
            method,
            cache: "no-store"
        }

        if (data !== undefined) {
            options.headers = {
                "Content-Type": "application/json"
            }
            options.body = JSON.stringify(data)
        }

        const response = await fetch("/api" + path, options)

        if (response.status === 204) {
            return null
        }

        const body = await response.json().catch(() => null)

        if (!response.ok) {
            throw new Error(
                body?.message ||
                body?.error?.message ||
                response.statusText ||
                "Request failed"
            )
        }

        return body
    },

    async getTasks() {
        let page = 1
        const tasks = []

        while (true) {
            const body = await this.request(
                `/tasks?page=${page}&limit=10`
            )

            const list = body?.data ?? body?.tasks ?? body

            if (!Array.isArray(list)) {
                throw new Error("Invalid task response")
            }

            tasks.push(...list)

            if (Array.isArray(body) ||
                body.total === undefined ||
                tasks.length >= body.total ||
                list.length === 0) {
                break
            }

            page++
        }

        return tasks
    },

    async getSubjects() {
        const body = await this.request("/subjects")
        return body?.data ?? body?.subjects ?? body
    },

    createSubject(data) {
        return this.request("/subjects", "POST", data)
    },

    updateSubject(id, data) {
        return this.request(`/subjects/${id}`, "PUT", data)
    },

    deleteSubject(id) {
        return this.request(`/subjects/${id}`, "DELETE")
    },

    createTask(data) {
        return this.request("/tasks", "POST", data)
    },

    updateTask(id, data) {
        return this.request(`/tasks/${id}`, "PUT", data)
    },

    deleteTask(id) {
        return this.request(`/tasks/${id}`, "DELETE")
    }
}