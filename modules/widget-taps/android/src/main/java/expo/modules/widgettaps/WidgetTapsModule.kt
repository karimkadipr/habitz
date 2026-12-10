package expo.modules.widgettaps

import expo.modules.interfaces.taskManager.TaskManagerInterface
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WidgetTapsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("WidgetTaps")

    AsyncFunction("registerTaskAsync") { taskName: String ->
      val taskManager = appContext.legacyModule<TaskManagerInterface>()
        ?: throw IllegalStateException("expo-task-manager is not available")
      if (!taskManager.taskHasConsumerOfClass(taskName, WidgetTapConsumer::class.java)) {
        taskManager.registerTask(taskName, WidgetTapConsumer::class.java, emptyMap())
      }
    }

    Function("readWidgetProps") { widgetName: String ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      WidgetTapWatcher.preferences(context).getString(WidgetTapWatcher.propsKey(widgetName), null)
    }
  }
}
