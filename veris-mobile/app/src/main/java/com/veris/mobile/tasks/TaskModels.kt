package com.veris.mobile.tasks

enum class TaskStatus {
    CREATED,
    RUNNING,
    WAITING_APPROVAL,
    COMPLETE,
    FAILED,
    BLOCKED
}

data class VerisTask(
    val id: String,
    val title: String,
    val prompt: String,
    val status: TaskStatus = TaskStatus.CREATED,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis(),
    val events: List<TaskEvent> = emptyList()
)

data class TaskEvent(
    val type: String,
    val message: String,
    val timestamp: Long = System.currentTimeMillis()
)
