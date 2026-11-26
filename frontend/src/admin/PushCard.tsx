"use client";
// Settings card: turn on push alerts for this phone or computer, see which devices get them, send a test.
import { useEffect, useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Pill, useAction, useLoad } from "@/components/admin/ui";
import { currentEndpoint, enablePush, isIOS, isStandalone, pushSupported, type PushStatus } from "@/lib/push";

export default function PushCard() {
  const { data, err: loadErr, reload } = useLoad<PushStatus>("/api/admin/push");
  const { busy, err, run, Toast } = useAction();
  const [here, setHere] = useState<string | null>(null);
  const [env, setEnv] = useState({ supported: true, ios: false, standalone: false });

  useEffect(() => {
    // Browser-only facts, read once after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnv({ supported: pushSupported(), ios: isIOS(), standalone: isStandalone() });
    currentEndpoint().then(setHere).catch(() => {});
  }, []);

  const thisOn = !!here && !!data?.devices.some((d) => d.endpoint === here);
  const needsHomeScreen = env.ios && !env.standalone;

  return (
    <section id="phone" className="ad-card pad st-block">
      <div className="st-h">
        <div>
          <h2>Phone notifications</h2>
          <p>New leads, chats that ask for you, client messages, approvals and paid invoices arrive on your phone a second after they happen. They follow the same switches as the email alerts above.</p>
        </div>
        {data && <Pill tone={thisOn ? "green" : ""}>{thisOn ? "On for this device" : "Off for this device"}</Pill>}
      </div>
      <Err>{loadErr || err}</Err>
      {data && !data.enabled && (
        <p className="st-note">
          Not set up on the server yet. Run <code>python -m app.cli vapid</code> once and add <code>VAPID_PUBLIC_KEY</code> and <code>VAPID_PRIVATE_KEY</code> to the environment.
        </p>
      )}
      {data?.enabled && needsHomeScreen && (
        <ol className="st-steps">
          <li>Open this page in Safari on your iPhone.</li>
          <li>
            Tap <b>Share</b>, then <b>Add to Home Screen</b>.
          </li>
          <li>
            Open <b>Krijo</b> from the Home Screen, sign in, and come back here to tap <b>Turn on</b>.
          </li>
        </ol>
      )}
      {data?.enabled && !env.supported && !needsHomeScreen && <p className="st-note">This browser can&apos;t show push notifications. Try Safari on iPhone (from the Home Screen), or Chrome, Edge or Firefox.</p>}
      {data?.enabled && env.supported && (
        <div className="st-row">
          {!thisOn ? (
            <button
              type="button"
              className="ad-btn"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  setHere(await enablePush(data.public_key));
                  reload();
                }, "Notifications are on for this device")
              }
            >
              Turn on for this device
            </button>
          ) : (
            <button type="button" className="ad-btn sec" disabled={busy} onClick={() => run(() => adminApi("/api/admin/push/test", { method: "POST" }), "Test sent")}>
              Send a test
            </button>
          )}
        </div>
      )}
      {!!data?.devices.length && (
        <ul className="st-int">
          {data.devices.map((d) => (
            <li key={d.id}>
              <div>
                <b>
                  {d.device || "Device"}
                  {d.endpoint === here ? " (this one)" : ""}
                </b>
                <span>Added {new Date(d.created_at).toLocaleDateString("en-GB")}{d.last_ok_at ? ` · last alert ${new Date(d.last_ok_at).toLocaleString("en-GB")}` : ""}</span>
              </div>
              <button
                type="button"
                className="ad-btn sm ghost"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await adminApi(`/api/admin/push/${d.id}`, { method: "DELETE" });
                    reload();
                  }, "Removed")
                }
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      {Toast}
    </section>
  );
}
