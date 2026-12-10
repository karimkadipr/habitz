package expo.modules.widgettaps

import android.content.Context
import android.os.Bundle
import expo.modules.interfaces.taskManager.TaskConsumer
import expo.modules.interfaces.taskManager.TaskConsumerInterface
import expo.modules.interfaces.taskManager.TaskInterface
import expo.modules.interfaces.taskManager.TaskManagerUtilsInterface
import expo.modules.interfaces.taskManager.TaskServiceProviderHelper

/**
 * The JS task that logs widget ticks. expo-task-manager restores it when the process
 * starts and, if the app isn't running, loads the JS without a screen to run it.
 */
class WidgetTapConsumer(context: Context?, taskManagerUtils: TaskManagerUtilsInterface?) :
  TaskConsumer(context, taskManagerUtils), TaskConsumerInterface {

  private var task: TaskInterface? = null

  override fun taskType(): String = "habitz-widget-tap"

  override fun didRegister(task: TaskInterface) {
    this.task = task
  }

  override fun didUnregister() {
    task = null
  }

  private fun run(data: Bundle) {
    task?.let { taskManagerUtils.executeTask(it, data, null) }
  }

  companion object {
    fun runAll(context: Context, data: Bundle) {
      val service = TaskServiceProviderHelper.getTaskServiceImpl(context) ?: return
      service.getTaskConsumers(context.packageName)
        .filterIsInstance<WidgetTapConsumer>()
        .forEach { it.run(data) }
    }
  }
}
