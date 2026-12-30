package com.sadianova.shuddho;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Delivers content shared into the app (text, images, PDFs) to the web layer
 * as a "shared" event. Events are retained until the web app listens, so a
 * share that cold-starts the app is not lost while the page loads.
 */
@CapacitorPlugin(name = "ShareIn")
public class ShareInPlugin extends Plugin {

    public void deliver(JSObject data) {
        notifyListeners("shared", data, true);
    }
}
