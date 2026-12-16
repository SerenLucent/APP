package com.twoplace.app;

final class LauncherNavigationPolicy {
    static boolean opensHome(String action, boolean fromLauncher) {
        return "android.intent.action.MAIN".equals(action) && fromLauncher;
    }

    static String freshHomeUrl(String home, long launchId) {
        return home + "?app-entry=" + launchId;
    }
}
