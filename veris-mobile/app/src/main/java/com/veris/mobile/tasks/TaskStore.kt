package com.veris.mobile.tasks

object TaskStore {

    private val tasks = mutableListOf<VerisTask>()

    fun create(title: String, prompt: String): VerisTask {
        val task = VerisTask(
            id = "task-${System.currentTimeMillis()}",
            title = title,
            prompt = prompt
        )

        tasks.add(0, task)
        return task
    }

    fun list(): List<VerisTask> = tasks.toList()

    fun addEvent(taskId: String, event: TaskEvent) {
        val index = tasks.indexOfFirst { it.id == taskId }

        if (index < 0) return

        val current = tasks[index]

        tasks[index] = current.copy(
            events = current.events + event,
            updatedAt = System.currentTimeMillis()
        )
    }

    fun updateStatus(taskId: String, status: TaskStatus) {
        val index = tasks.indexOfFirst { it.id == taskId }

        if (index < 0) return

        val current = tasks[index]

        tasks[index] = current.copy(
            status = status,
            updatedAt = System.currentTimeMillis()
        )
    }
}
