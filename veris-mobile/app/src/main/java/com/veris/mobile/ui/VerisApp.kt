package com.veris.mobile.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier

enum class VerisTab {
    CHAT,
    MODELS,
    TASKS,
    RUNTIME,
    LOGS
}

@Composable
fun VerisApp() {
    var tab by remember { mutableStateOf(VerisTab.CHAT) }

    Scaffold(
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    selected = tab == VerisTab.CHAT,
                    onClick = { tab = VerisTab.CHAT },
                    label = { Text("Chat") },
                    icon = {}
                )

                NavigationBarItem(
                    selected = tab == VerisTab.MODELS,
                    onClick = { tab = VerisTab.MODELS },
                    label = { Text("Models") },
                    icon = {}
                )

                NavigationBarItem(
                    selected = tab == VerisTab.TASKS,
                    onClick = { tab = VerisTab.TASKS },
                    label = { Text("Tasks") },
                    icon = {}
                )

                NavigationBarItem(
                    selected = tab == VerisTab.RUNTIME,
                    onClick = { tab = VerisTab.RUNTIME },
                    label = { Text("Runtime") },
                    icon = {}
                )

                NavigationBarItem(
                    selected = tab == VerisTab.LOGS,
                    onClick = { tab = VerisTab.LOGS },
                    label = { Text("Logs") },
                    icon = {}
                )
            }
        }
    ) { padding ->
        Box(modifier = Modifier.padding(padding)) {
            when (tab) {
                VerisTab.CHAT -> ChatScreen()
                VerisTab.MODELS -> ModelManagerScreen()
                VerisTab.TASKS -> TaskScreen()
                VerisTab.RUNTIME -> LocalRuntimeScreen()
                VerisTab.LOGS -> LogsScreen()
            }
        }
    }
}
