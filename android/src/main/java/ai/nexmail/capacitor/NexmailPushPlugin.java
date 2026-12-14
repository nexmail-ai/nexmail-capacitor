package ai.nexmail.capacitor;

import ai.nexmail.push.Nexmail;
import ai.nexmail.push.NexmailError;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import kotlin.Unit;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Passes calls between JavaScript and the Android SDK. In Java, so it builds in an
 * app without Kotlin.
 */
@CapacitorPlugin(name = "NexmailPush")
public final class NexmailPushPlugin extends Plugin {

  @Override
  public void load() {
    // Capacitor keeps a tap until JavaScript listens, also across a reload.
    Nexmail.onOpened(
        notification -> {
          JSObject tap = new JSObject();
          tap.put("messageId", notification.getMessageId());
          tap.put("url", notification.getUrl());
          tap.put("data", notification.getData().toString());
          notifyListeners("opened", tap, true);
          return Unit.INSTANCE;
        });
  }

  /** A tap from here on waits for the next bridge. */
  @Override
  protected void handleOnDestroy() {
    Nexmail.onOpened(null);
    Nexmail.onError(null);
  }

  @PluginMethod
  public void initialize(PluginCall call) {
    Nexmail.onError(
        error -> {
          notifyListeners("error", describe(error));
          return Unit.INSTANCE;
        });
    Nexmail.initialize(getContext(), call.getString("appKey", ""));
    call.resolve();
  }

  @PluginMethod
  public void login(PluginCall call) {
    Nexmail.login(call.getString("userId", ""), call.getString("signature"), call.getString("email"));
    call.resolve();
  }

  @PluginMethod
  public void logout(PluginCall call) {
    Nexmail.logout();
    call.resolve();
  }

  @PluginMethod
  public void identify(PluginCall call) throws JSONException {
    Nexmail.identify(call.getString("firstName"), call.getString("lastName"), properties(call));
    call.resolve();
  }

  @PluginMethod
  public void track(PluginCall call) throws JSONException {
    Double value = call.getData().has("value") ? call.getData().getDouble("value") : null;
    Nexmail.track(call.getString("name", ""), properties(call), value);
    call.resolve();
  }

  @PluginMethod
  public void requestPermission(PluginCall call) {
    Nexmail.requestPermission(
        getActivity(),
        allowed -> {
          call.resolve(new JSObject().put("allowed", allowed));
          return Unit.INSTANCE;
        });
  }

  private static Map<String, Object> properties(PluginCall call) throws JSONException {
    return map(new JSONObject(call.getString("properties", "{}")));
  }

  private static Map<String, Object> map(JSONObject json) throws JSONException {
    Map<String, Object> out = new HashMap<>();
    for (Iterator<String> keys = json.keys(); keys.hasNext(); ) {
      String key = keys.next();
      out.put(key, plain(json.get(key)));
    }
    return out;
  }

  private static Object plain(Object value) throws JSONException {
    if (value == JSONObject.NULL) return null;
    if (value instanceof JSONObject) return map((JSONObject) value);
    if (!(value instanceof JSONArray)) return value;
    JSONArray list = (JSONArray) value;
    List<Object> out = new ArrayList<>();
    for (int i = 0; i < list.length(); i++) out.add(plain(list.get(i)));
    return out;
  }

  private static JSObject describe(NexmailError error) {
    JSObject out = new JSObject();
    if (error instanceof NexmailError.EventRefused) {
      out.put("code", "event_refused");
      out.put("event", ((NexmailError.EventRefused) error).getName());
      out.put("reason", ((NexmailError.EventRefused) error).getCode());
    } else if (error instanceof NexmailError.Refused) {
      out.put("code", "refused");
      out.put("reason", ((NexmailError.Refused) error).getCode());
    } else {
      out.put("code", code(error));
    }
    return out;
  }

  private static String code(NexmailError error) {
    if (error instanceof NexmailError.InvalidAppKey) return "invalid_app_key";
    if (error instanceof NexmailError.SecretKeyInApp) return "secret_key_in_app";
    if (error instanceof NexmailError.InvalidUserId) return "invalid_user_id";
    if (error instanceof NexmailError.InvalidSignature) return "invalid_signature";
    if (error instanceof NexmailError.InvalidProperties) return "invalid_properties";
    if (error instanceof NexmailError.FirebaseNotSetUp) return "firebase_not_set_up";
    return "no_push_token";
  }
}
