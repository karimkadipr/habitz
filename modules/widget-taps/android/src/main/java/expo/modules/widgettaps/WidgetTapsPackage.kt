package expo.modules.widgettaps

import android.app.Application
import android.content.Context
import expo.modules.core.interfaces.ApplicationLifecycleListener
import expo.modules.core.interfaces.Package

/** Starts watching the widget as soon as the app's process starts, before any widget tap is handled. */
class WidgetTapsPackage : Package {
  override fun createApplicationLifecycleListeners(context: Context): List<ApplicationLifecycleListener> =
    listOf(object : ApplicationLifecycleListener {
      override fun onCreate(application: Application) {
        WidgetTapWatcher.start(application)
      }
    })
}
