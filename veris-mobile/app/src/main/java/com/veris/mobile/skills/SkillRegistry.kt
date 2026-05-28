package com.veris.mobile.skills

import com.veris.mobile.security.RiskLevel

object SkillRegistry {

    fun defaultSkills(): List<SkillDefinition> {
        return listOf(
            SkillDefinition(
                id = "local_file_list",
                name = "List Veris Files",
                category = "FILES",
                description = "List files inside the Veris local workspace.",
                tool = "files.list",
                localOnly = true,
                enabledByDefault = true,
                riskLevel = RiskLevel.LOW
            ),
            SkillDefinition(
                id = "local_file_read",
                name = "Read Veris File",
                category = "FILES",
                description = "Read approved local files inside the Veris workspace.",
                tool = "files.read",
                localOnly = true,
                enabledByDefault = true,
                riskLevel = RiskLevel.LOW
            ),
            SkillDefinition(
                id = "local_file_write",
                name = "Write Veris File",
                category = "FILES",
                description = "Write files inside the Veris workspace.",
                tool = "files.write",
                localOnly = true,
                enabledByDefault = true,
                riskLevel = RiskLevel.MEDIUM
            ),
            SkillDefinition(
                id = "memory_write",
                name = "Write Memory",
                category = "MEMORY",
                description = "Save local memory to the phone.",
                tool = "memory.write",
                localOnly = true,
                enabledByDefault = true,
                riskLevel = RiskLevel.LOW
            ),
            SkillDefinition(
                id = "memory_search",
                name = "Search Memory",
                category = "MEMORY",
                description = "Search local Veris memory.",
                tool = "memory.search",
                localOnly = true,
                enabledByDefault = true,
                riskLevel = RiskLevel.LOW
            ),
            SkillDefinition(
                id = "android_open_app",
                name = "Open Android App",
                category = "ANDROID",
                description = "Open an installed Android app by package name.",
                tool = "android.open_app",
                localOnly = true,
                enabledByDefault = false,
                riskLevel = RiskLevel.MEDIUM
            )
        )
    }
}
