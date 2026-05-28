package com.veris.mobile.security

object LocalOnlyGuard {

    var cloudEnabled: Boolean = false
    var pcSyncEnabled: Boolean = false
    var lanGatewayEnabled: Boolean = false
    var shellEnabled: Boolean = false

    fun canUseCloud(): Boolean = cloudEnabled

    fun canUsePcSync(): Boolean = pcSyncEnabled

    fun canExposeLanGateway(): Boolean = lanGatewayEnabled

    fun canRunShell(): Boolean = shellEnabled

    fun gatewayHost(): String {
        return if (lanGatewayEnabled) "0.0.0.0" else "127.0.0.1"
    }

    fun blockReasonForCloud(): String {
        return "Cloud is disabled. Veris Mobile is running in local-only mode."
    }

    fun blockReasonForPcSync(): String {
        return "PC sync is disabled. Enable it manually in Settings."
    }

    fun blockReasonForShell(): String {
        return "Shell execution is disabled for safety."
    }
}
