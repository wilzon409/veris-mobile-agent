package com.veris.mobile.skills

import com.veris.mobile.security.RiskLevel

data class SkillDefinition(
    val id: String,
    val name: String,
    val category: String,
    val description: String,
    val tool: String,
    val localOnly: Boolean,
    val enabledByDefault: Boolean,
    val riskLevel: RiskLevel
)
