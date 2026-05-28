package com.veris.mobile.runtime

data class GatewayStatus(
    val ok: Boolean,
    val name: String = "Veris Mobile Runtime",
    val localOnly: Boolean = true,
    val workspaceReady: Boolean,
    val modelReady: Boolean,
    val toolsReady: Boolean,
    val timestamp: Long = System.currentTimeMillis()
)
