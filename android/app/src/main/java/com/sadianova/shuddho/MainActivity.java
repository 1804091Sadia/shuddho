package com.sadianova.shuddho;

import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.util.Base64;
import androidx.activity.EdgeToEdge;
import androidx.core.content.IntentCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginHandle;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

public class MainActivity extends BridgeActivity {

    private static final int MAX_FILE_BYTES = 15 * 1024 * 1024;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ShareInPlugin.class);
        registerExtraPlugins();
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        handleShareIntent(getIntent());
    }

    /** Hook for app-specific native plugins (overridden by generated code if needed). */
    protected void registerExtraPlugins() {}

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleShareIntent(intent);
    }

    private void handleShareIntent(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String type = intent.getType();
        if (type == null) return;

        JSObject data = new JSObject();
        Uri stream = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri.class);
        if (type.startsWith("text/") && stream == null) {
            CharSequence text = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            String subject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
            StringBuilder sb = new StringBuilder();
            if (subject != null && !subject.isEmpty() && (text == null || !text.toString().contains(subject))) {
                sb.append(subject).append('\n');
            }
            if (text != null) sb.append(text);
            if (sb.length() == 0) return;
            data.put("kind", "text");
            data.put("text", sb.toString());
        } else if (stream != null) {
            String dataUrl = readAsDataUrl(stream, type);
            if (dataUrl == null) return;
            data.put("kind", type.startsWith("image/") ? "image" : "file");
            data.put("mime", type);
            data.put("name", displayName(stream));
            data.put("dataUrl", dataUrl);
        } else {
            return;
        }

        intent.setAction(Intent.ACTION_MAIN);
        if (getBridge() == null) return;
        PluginHandle handle = getBridge().getPlugin("ShareIn");
        if (handle != null && handle.getInstance() instanceof ShareInPlugin) {
            ((ShareInPlugin) handle.getInstance()).deliver(data);
        }
    }

    private String displayName(Uri uri) {
        try (Cursor c = getContentResolver().query(uri, new String[] {OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) return c.getString(0);
        } catch (Exception ignored) {
        }
        String last = uri.getLastPathSegment();
        return last != null ? last : "shared";
    }

    private String readAsDataUrl(Uri uri, String mime) {
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            if (in == null) return null;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int total = 0;
            int n;
            while ((n = in.read(buf)) != -1) {
                total += n;
                if (total > MAX_FILE_BYTES) return null;
                out.write(buf, 0, n);
            }
            return "data:" + mime + ";base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return null;
        }
    }
}
