package com.twoplace.app;

import org.junit.Test;
import static org.junit.Assert.*;

public class LauncherNavigationPolicyTest {
    @Test public void launcherStartsAtHomeButExternalCallbacksKeepTheirScreen() {
        assertTrue(LauncherNavigationPolicy.opensHome("android.intent.action.MAIN", true));
        assertFalse(LauncherNavigationPolicy.opensHome("android.intent.action.MAIN", false));
        assertFalse(LauncherNavigationPolicy.opensHome("android.intent.action.VIEW", true));
        assertFalse(LauncherNavigationPolicy.opensHome(null, true));
    }

    @Test public void launcherRefreshBypassesCachedEntryAndStillAllowsHomeExitConfirmation() {
        String home = LauncherNavigationPolicy.freshHomeUrl("https://serenlucent.github.io/APP/TwoPlace/", 1234L);
        assertEquals("https://serenlucent.github.io/APP/TwoPlace/?app-entry=1234", home);
        assertEquals(BackNavigationPolicy.Action.EXIT_PROMPT, BackNavigationPolicy.resolve(home, "\"home\""));
    }
}
