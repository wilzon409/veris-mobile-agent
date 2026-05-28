package com.veris.mobile.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.veris.mobile.tools.ToolResult

@Composable
fun ToolCard(result: ToolResult) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp)
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(
                text = if (result.success) "✅ ${result.tool}" else "⚠️ ${result.tool}",
                style = MaterialTheme.typography.titleMedium
            )

            Spacer(modifier = Modifier.height(6.dp))

            if (result.success) {
                Text(result.output.ifBlank { "Completed." })
            } else {
                Text(result.error ?: "Unknown error.")
            }
        }
    }
}
