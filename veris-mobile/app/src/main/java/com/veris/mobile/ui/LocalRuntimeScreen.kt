package com.veris.mobile.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.veris.mobile.llm.LlamaBinaryManager
import com.veris.mobile.llm.ModelRegistry
import com.veris.mobile.workspace.WorkspacePaths
import kotlinx.coroutines.launch

@Composable
fun LocalRuntimeScreen() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var status by remember { mutableStateOf(LlamaBinaryManager.checkStatus(context)) }
    var isTesting by remember { mutableStateOf(false) }

    val root = WorkspacePaths.root(context)
    val model = ModelRegistry.selectedModel(context)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState())
    ) {
        Text("Local Runtime Verification", style = MaterialTheme.typography.headlineSmall)
        Spacer(modifier = Modifier.height(16.dp))

        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text("Workspace Check", style = MaterialTheme.typography.titleMedium)
                Text("- Path: ${root.absolutePath}")
                Text("- Exists: ${root.exists()}")
            }
        }
        Spacer(modifier = Modifier.height(8.dp))

        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text("Model Configuration", style = MaterialTheme.typography.titleMedium)
                Text("- Selected: ${model?.name ?: "None"}")
                Text("- Path: ${model?.absolutePath ?: "N/A"}")
            }
        }
        Spacer(modifier = Modifier.height(8.dp))

        Card(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text("Llama.cpp Binary Config", style = MaterialTheme.typography.titleMedium)
                Text("- Installed: ${status.isInstalled}")
                Text("- Executable: ${status.isExecutable}")
                if (!status.isInstalled) {
                    Text("- Expected Path: ${status.binaryPath}", color = MaterialTheme.colorScheme.error)
                }
            }
        }
        Spacer(modifier = Modifier.height(16.dp))

        Button(
            onClick = {
                scope.launch {
                    isTesting = true
                    status = LlamaBinaryManager.runTestPrompt(context)
                    isTesting = false
                }
            },
            enabled = !isTesting
        ) {
            Text(if (isTesting) "Running Test..." else "Run Local Test")
        }

        Spacer(modifier = Modifier.height(16.dp))
        
        if (status.testOutput != null) {
            Text("Test Output:", style = MaterialTheme.typography.titleMedium)
            Surface(
                color = MaterialTheme.colorScheme.surfaceVariant,
                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
            ) {
                Text(
                    text = status.testOutput ?: "",
                    modifier = Modifier.padding(12.dp),
                    style = MaterialTheme.typography.bodySmall
                )
            }
        }
    }
}
