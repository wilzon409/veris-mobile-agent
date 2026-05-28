package com.veris.mobile.phoneops

class PhoneOpsEventStore private constructor() {
    companion object {
        val instance = PhoneOpsEventStore()
    }
    
    private val auditLogs = mutableListOf<String>()
    private val summaries = mutableListOf<String>()
    
    fun addEvent(summary: String) {
        summaries.add(summary)
        if (summaries.size > 20) summaries.removeAt(0)
    }
    
    fun addAuditLog(log: String) {
        auditLogs.add(log)
        if (auditLogs.size > 50) auditLogs.removeAt(0)
    }
    
    fun getSummaries(): List<String> = summaries.toList()
    fun getAuditLogs(): List<String> = auditLogs.toList()
}
