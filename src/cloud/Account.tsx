import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { Controls } from "./mount";
import { cloud } from "./client";

export function Account({ read, apply, validate }: Controls) {
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const { data } = cloud.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
      setMessage("");
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function run(action: () => Promise<string>) {
    setBusy(true);
    try {
      setMessage(await action());
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : "Unable to sync. Check your connection.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function sync(upload: boolean) {
    if (!user) return "";
    const key = "bytebound-revision-" + user.id;
    if (upload) {
      if (
        !confirm(
          "Replace your cloud backup with this device’s progress, including code and drafts?",
        )
      )
        return "";
      const { data, error } = await cloud.rpc("sync_progress", {
        snapshot: JSON.parse(JSON.stringify(read())),
        expected_revision: Number(localStorage.getItem(key) || 0),
        expected_player: user.id,
      });
      if (error) throw error;
      if (!data)
        return "Cloud progress changed. Export your local copy, then restore the cloud backup before uploading again.";
      localStorage.setItem(key, String(data));
      return "Cloud backup saved.";
    }
    const { data, error } = await cloud
      .from("player_saves")
      .select("revision,payload,updated_at")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return "No cloud backup yet.";
    const save = validate(data.payload);
    if (
      confirm(
        "Replace this device’s progress with the backup from " +
          new Date(data.updated_at).toLocaleString() +
          "? Your current save will be archived.",
      )
    ) {
      await apply(save);
      localStorage.setItem(key, String(data.revision));
    }
    return "";
  }
  return (
    <section>
      <h3>Cloud backup</h3>
      <p>
        Signed-in attempts sync automatically with exercise ID, version, mode,
        result and time. Uploading a backup also sends your saved code. Signing
        out keeps progress on this device.
      </p>
      {user ? (
        <>
          <p>{user.email}</p>
          <button disabled={busy} onClick={() => run(() => sync(true))}>
            Upload backup
          </button>
          <button disabled={busy} onClick={() => run(() => sync(false))}>
            Restore backup
          </button>
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                const { error } = await cloud.auth.signOut({ scope: "local" });
                if (error) throw error;
                return "";
              })
            }
          >
            Sign out
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const signup =
              (e.nativeEvent as SubmitEvent).submitter?.id === "signup";
            const credentials = {
              email: String(data.get("email")),
              password: String(data.get("password")),
            };
            run(async () => {
              const { error } = signup
                ? await cloud.auth.signUp(credentials)
                : await cloud.auth.signInWithPassword(credentials);
              if (error) throw error;
              return signup
                ? "Check your email if confirmation is required."
                : "Signed in.";
            });
          }}
        >
          <label>
            Email{" "}
            <input type="email" required name="email" autoComplete="email" />
          </label>
          <label>
            Password{" "}
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button disabled={busy}>Sign in</button>
          <button disabled={busy} id="signup">
            Create account
          </button>
        </form>
      )}
      <p role="status">{message}</p>
    </section>
  );
}
