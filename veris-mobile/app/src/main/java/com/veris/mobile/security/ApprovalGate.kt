package com.veris.mobile.security

import com.veris.mobile.tools.ToolCommand

object ApprovalGate {

    fun riskFor(command: ToolCommand): RiskLevel {
        return when (command.tool) {
            "files.list" -> RiskLevel.LOW
            "files.read" -> RiskLevel.LOW
            "memory.write" -> RiskLevel.LOW
            "memory.search" -> RiskLevel.LOW
            "local_llm.generate" -> RiskLevel.LOW

            "files.write" -> RiskLevel.MEDIUM
            "android.open_app" -> RiskLevel.MEDIUM
            "android.tap" -> RiskLevel.MEDIUM
            "android.type" -> RiskLevel.MEDIUM

            "files.delete" -> RiskLevel.HIGH
            "shell.run" -> RiskLevel.HIGH
            "network.upload" -> RiskLevel.HIGH

            "payments.control",
            "banking.control",
            "credentials.read" -> RiskLevel.BLOCKED

            else -> RiskLevel.MEDIUM
        }
    }

    fun requiresApproval(command: ToolCommand): Boolean {
        return when (riskFor(command)) {
            RiskLevel.LOW -> false
            RiskLevel.MEDIUM -> true
            RiskLevel.HIGH -> true
            RiskLevel.BLOCKED -> true
        }
    }

    fun canRun(command: ToolCommand, approved: Boolean): Boolean {
        val risk = riskFor(command)

        if (risk == RiskLevel.BLOCKED) return false
        if (requiresApproval(command) && !approved) return false

        return true
    }

    fun blockReason(command: ToolCommand): String {
        return when (riskFor(command)) {
            RiskLevel.BLOCKED -> "This action is blocked by Veris safety policy."
            RiskLevel.HIGH -> "This is a high-risk action and requires approval."
            RiskLevel.MEDIUM -> "This action requires approval."
            RiskLevel.LOW -> "Allowed."
        }
    }
}
