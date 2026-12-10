// Background tasks must be defined before anything else runs: Android can start
// the app without a screen (a reminder button, the periodic refresh), and then
// only this entry file is evaluated, not the routes.
import './src/lib/backgroundTasks';
import 'expo-router/entry';
