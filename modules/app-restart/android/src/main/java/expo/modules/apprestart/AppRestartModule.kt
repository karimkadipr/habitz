package expo.modules.apprestart

import android.content.Intent
import android.os.Handler
import android.os.Looper
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.system.exitProcess

/** Restarts the app's process, so a new layout direction (Arabic is right to left) applies everywhere. */
class AppRestartModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AppRestart")

    Function("restart") {
      val context = appContext.reactContext ?: return@Function false
      val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
        ?: return@Function false
      // React Native saves the new direction with SharedPreferences.apply(), which writes in the
      // background: give it a moment to reach the disk before the process ends.
      Handler(Looper.getMainLooper()).postDelayed({
        context.startActivity(Intent.makeRestartActivityTask(launch.component))
        exitProcess(0)
      }, RESTART_DELAY_MS)
      true
    }
  }

  private companion object {
    const val RESTART_DELAY_MS = 400L
  }
}
