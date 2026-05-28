package com.veris.mobile.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.veris.mobile.llm.LocalLlmManager
import com.veris.mobile.llm.ModelRegistry
import kotlinx.coroutines.launch

@Composable
fun ChatScreen() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var prompt by remember { mutableStateOf("") }
    var response by remember { mutableStateOf("") }
    var isRunning by remember { mutableStateOf(false) }

    val selectedModel = ModelRegistry.selectedModel(context)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {

        Text(
            text = "Veris Local Chat",
            style = MaterialTheme.typography.headlineSmall
        )

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = selectedModel?.let { "Active model: ${it.name}" }
                ?: "No local model selected."
        )

        Spacer(modifier = Modifier.height(12.dp))

        OutlinedTextField(
            value = prompt,
            onValueChange = { prompt = it },
            modifier = Modifier.fillMaxWidth(),
            label = { Text("Prompt") },
            minLines = 3
        )

        Spacer(modifier = Modifier.height(12.dp))

        Button(
            enabled = !isRunning,
            onClick = {
                scope.launch {
                    isRunning = true
                    response = "Thinking locally..."

                    val manager = LocalLlmManager(context)
                    val result = manager.generate(prompt)

                    response = if (result.success) {
                        result.output
                    } else {
                        result.error ?: "Unknown local LLM error."
                    }

                    isRunning = false
                }
            }
        ) {
            Text(if (isRunning) "Running..." else "Send to Local Model")
        }

        Spacer(modifier = Modifier.height(16.dp))

        Text(
            text = response,
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
        )
    }
}
