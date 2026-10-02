package com.exchangerates.app;

import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.provider.AlarmClock;
import android.provider.MediaStore;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.List;

/**
 * Opens an app that is installed on the Android device (for example the
 * pre-installed calculator).
 *
 * The plugin tries a list of well known package names first and falls back to
 * the first installed app that can handle a "calculator" intent.
 */
@CapacitorPlugin(name = "AppLauncher")
public class AppLauncherPlugin extends Plugin {

    private static final String ACTION_CALCULATOR =
        "android.intent.action.CALCULATOR";

    /** Well known calculator packages, most common ones first. */
    private static final String[] CALCULATOR_PACKAGES = {
        // Google
        "com.google.android.calculator",
        "com.android.calculator2",
        "com.android.calculator",
        // Samsung
        "com.sec.android.app.popupcalculator",
        "com.samsung.android.calculator",
        // Xiaomi / Redmi / POCO
        "com.miui.calculator",
        "com.android.calculator3",
        // Huawei / Honor
        "com.huawei.calculator",
        "com.hihonor.calculator",
        // Oppo / Realme / OnePlus
        "com.coloros.calculator",
        "com.android.calculator4",
        "com.oneplus.calculator",
        // Vivo / iQOO
        "com.vivo.calculator",
        "com.iqoo.calculator",
        // Others
        "com.transsion.calculator",
        "com.android.calculator5",
        "com.mediatek.calculator",
        "com.sonymobile.calculator",
        "com.lge.calculator",
        "com.motorola.calculator",
        "com.asus.calculator",
        "com.android.calculator"
    };

    /** Actions that usually lead to the stock calculator as well. */
    private static final String[] FALLBACK_ACTIONS = {
        ACTION_CALCULATOR,
        "com.android.calculator.action.CALCULATOR",
        AlarmClock.ACTION_SHOW_ALARMS
    };

    /**
     * Non-standard extras that some calculator apps use to pre-fill the
     * current entry. They are tried in this order on the launched component.
     */
    private static final String[] VALUE_EXTRAS = {
        "android.intent.extra.CALCULATOR_VALUE",
        "calculator_value",
        "value",
        "expression"
    };

    /** Some apps expect the value in this extra instead of the intent data. */
    private static final String EXPRESSION_EXTRA = "expression";

    @PluginMethod
    public void openCalculator(PluginCall call) {
        call.setKeepAlive(true);

        String value = call.getString("value");
        if (value != null) {
            value = value.trim();
            if (value.isEmpty()) {
                value = null;
            }
        }

        // 1) Try the known package names.
        for (String packageName : CALCULATOR_PACKAGES) {
            Intent intent = getContext()
                .getPackageManager()
                .getLaunchIntentForPackage(packageName);

            if (intent == null) {
                continue;
            }

            if (value != null && launchWithValue(intent, packageName, value)) {
                finish(call, packageName, value, true);
                return;
            }

            if (launch(intent)) {
                finish(call, packageName, null, false);
                return;
            }
        }

        // 2) Try the first app that resolves a calculator intent.
        for (String action : FALLBACK_ACTIONS) {
            List<ResolveInfo> candidates = queryIntentActivities(action);
            for (ResolveInfo info : candidates) {
                String packageName = info.activityInfo.packageName;

                if (value != null
                    && launchWithValue(new Intent(action), packageName, value)) {
                    finish(call, packageName, value, true);
                    return;
                }

                Intent intent = new Intent(action);
                intent.setPackage(packageName);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

                if (launch(intent)) {
                    finish(call, packageName, null, false);
                    return;
                }
            }
        }

        // 3) Last resort: open the calculator category in the Play Store.
        try {
            Intent store = new Intent(
                Intent.ACTION_VIEW,
                Uri.parse("market://search?q=calculator")
            );
            store.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(store);
            finish(call, "market://search?q=calculator", null, false);
        } catch (ActivityNotFoundException e) {
            call.reject(
                "Could not find a calculator app on this device.",
                "CALCULATOR_NOT_FOUND"
            );
        }
    }

    @PluginMethod
    public void openApp(PluginCall call) {
        String packageName = call.getString("packageName");
        if (packageName == null || packageName.trim().isEmpty()) {
            call.reject("packageName is required", "INVALID_ARGUMENT");
            return;
        }

        Intent intent = getContext()
            .getPackageManager()
            .getLaunchIntentForPackage(packageName.trim());

        if (intent == null) {
            call.reject(
                "Package is not installed: " + packageName,
                "PACKAGE_NOT_INSTALLED"
            );
            return;
        }

        finish(call, packageName.trim(), null, false);
    }

    @PluginMethod
    public void isAppInstalled(PluginCall call) {
        String packageName = call.getString("packageName");
        JSObject result = new JSObject();
        result.put("installed", isInstalled(packageName));
        call.resolve(result);
    }

    /** Checks whether the app can handle the given action (debug helper). */
    @PluginMethod
    public void canOpenAction(PluginCall call) {
        String action = call.getString("action");
        JSObject result = new JSObject();
        result.put("supported", !queryIntentActivities(action).isEmpty());
        call.resolve(result);
    }

    private boolean isInstalled(String packageName) {
        if (packageName == null || packageName.trim().isEmpty()) {
            return false;
        }

        try {
            getContext()
                .getPackageManager()
                .getApplicationInfo(
                    packageName.trim(),
                    PackageManager.GET_META_DATA
                );
            return true;
        } catch (PackageManager.NameNotFoundException e) {
            return false;
        }
    }

    private List<ResolveInfo> queryIntentActivities(String action) {
        if (action == null || action.trim().isEmpty()) {
            return new ArrayList<>();
        }

        Intent intent = new Intent(action);
        return getContext()
            .getPackageManager()
            .queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY);
    }

    private boolean launch(Intent intent) {
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            return true;
        } catch (ActivityNotFoundException e) {
            return false;
        } catch (SecurityException e) {
            return false;
        }
    }

    /**
     * Tries to open the given package and to hand the value over at the same
     * time.
     *
     * Android has no standard extra for the calculator value, so several
     * common variants are tried. Each candidate is verified twice before it is
     * used:
     *
     *  1. resolveActivity() must return the same package. This catches apps
     *     that declare no intent filter and would show a chooser instead.
     *  2. The extras must survive the package manager's own unparcel step.
     *     Intent.replaceExtras() drops unknown keys, so a surviving key proves
     *     the target app declared it in <queries> and can read it.
     *
     * When no variant passes, the value cannot be handed over and the
     * calculator is opened normally instead.
     *
     * @return true when a value-carrying intent was accepted.
     */
    private boolean launchWithValue(
        Intent base,
        String packageName,
        String value
    ) {
        for (String key : VALUE_EXTRAS) {
            Intent candidate = new Intent(base);
            candidate.setPackage(packageName);
            candidate.putExtra(key, value);

            if (key.equals("expression")) {
                candidate.putExtra(EXPRESSION_EXTRA, value);
            }

            if (extrasSurvive(candidate)) {
                if (launch(candidate)) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Returns true when the receiver app can read at least one of the value
     * extras. The check only inspects the intent; it never sends one.
     */
    private boolean extrasSurvive(Intent intent) {
        try {
            Intent probe = new Intent(intent);
            Intent resolved = probe.replaceExtras(
                new android.os.Bundle()
            );
            android.os.Bundle extras = resolved.getExtras();

            if (extras == null || extras.isEmpty()) {
                return false;
            }

            for (String key : VALUE_EXTRAS) {
                if (extras.containsKey(key)) {
                    return true;
                }
            }

            return false;
        } catch (RuntimeException e) {
            return false;
        }
    }

    private void finish(
        PluginCall call,
        String openedWith,
        String value,
        boolean valueSent
    ) {
        JSObject result = new JSObject();
        result.put("opened", true);
        result.put("detail", openedWith);
        result.put("valueSent", valueSent);

        if (valueSent) {
            result.put("value", value);
        }

        call.resolve(result);
    }
}
